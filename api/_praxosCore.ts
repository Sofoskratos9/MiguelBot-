import crypto from 'node:crypto';

export interface RedeemResult {
  ok: boolean;
  status: number;
  codeId?: string;
  featureKey?: string;
  error?: string;
}

interface AccessCodeRow {
  id: string;
  feature_key: string;
  max_uses: number;
  uses_count: number;
  expires_at: string | null;
  revoked_at: string | null;
}

const REQUEST_TIMEOUT_MS = 6000;

const getSupabaseUrl = (): string => (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
const getServiceRoleKey = (): string => (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

export const isPraxosCoreConfigured = (): boolean =>
  Boolean(getSupabaseUrl() && getServiceRoleKey());

/**
 * Generates a deterministic hash for lookup against `public.access_codes.code_hash`.
 * Never stores or logs raw access codes in plaintext.
 */
export const hashAccessCode = (rawCode: string): string => {
  const normalized = rawCode.trim().toUpperCase();
  const pepper = (process.env.ACCESS_CODE_PEPPER || '').trim();
  const material = pepper ? `${pepper}:${normalized}` : normalized;
  return crypto.createHash('sha256').update(material, 'utf8').digest('hex');
};

const fetchWithTimeout = async (url: string, init: RequestInit): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Server-side validation & atomic redemption of revocable access codes in `praxos-core`.
 * Enforces `product_slug`, `feature_key`, `revoked_at`, `expires_at`, and `uses_count < max_uses`.
 */
export const redeemPraxosAccessCode = async (
  rawCode: string,
  productSlug: string,
  requestedFeature: string
): Promise<RedeemResult> => {
  const url = getSupabaseUrl();
  const serviceKey = getServiceRoleKey();
  if (!url || !serviceKey) {
    return {
      ok: false,
      status: 503,
      error: 'Validación centralizada praxos-core no configurada en el servidor.',
    };
  }

  const trimmed = rawCode.trim();
  if (!trimmed) {
    return { ok: false, status: 400, error: 'Ingresa un código de acceso válido.' };
  }

  const codeHash = hashAccessCode(trimmed);
  const headers: Record<string, string> = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };

  try {
    const queryUrl =
      `${url}/rest/v1/access_codes` +
      `?code_hash=eq.${encodeURIComponent(codeHash)}` +
      `&product_slug=eq.${encodeURIComponent(productSlug)}` +
      `&select=id,feature_key,max_uses,uses_count,expires_at,revoked_at&limit=1`;

    const lookupRes = await fetchWithTimeout(queryUrl, { method: 'GET', headers });
    if (!lookupRes.ok) {
      return {
        ok: false,
        status: 502,
        error: `No se pudo validar el código en praxos-core (${lookupRes.status}).`,
      };
    }

    const rows = (await lookupRes.json()) as AccessCodeRow[];
    const row = Array.isArray(rows) ? rows[0] : undefined;
    if (!row) {
      return { ok: false, status: 403, error: 'Código de acceso inválido o no autorizado.' };
    }
    if (row.revoked_at) {
      return { ok: false, status: 403, error: 'Este código de acceso fue revocado.' };
    }
    if (row.expires_at && Date.now() > new Date(row.expires_at).getTime()) {
      return { ok: false, status: 403, error: 'Este código de acceso ha expirado.' };
    }
    if (row.feature_key !== 'ALL' && row.feature_key !== requestedFeature) {
      return { ok: false, status: 403, error: 'Este código no corresponde al cuaderno solicitado.' };
    }
    if (row.uses_count >= row.max_uses) {
      return { ok: false, status: 403, error: 'Este código alcanzó el límite máximo de usos.' };
    }

    // Optimistic concurrency guard: only increment if `uses_count` hasn't changed.
    const patchUrl =
      `${url}/rest/v1/access_codes` +
      `?id=eq.${encodeURIComponent(row.id)}` +
      `&uses_count=eq.${row.uses_count}` +
      `&revoked_at=is.null`;

    const patchRes = await fetchWithTimeout(patchUrl, {
      method: 'PATCH',
      headers: { ...headers, Prefer: 'return=representation' },
      body: JSON.stringify({ uses_count: row.uses_count + 1 }),
    });

    if (!patchRes.ok) {
      return {
        ok: false,
        status: 502,
        error: 'No se pudo registrar el uso del código en praxos-core.',
      };
    }

    const updated = (await patchRes.json()) as AccessCodeRow[];
    if (!Array.isArray(updated) || updated.length === 0) {
      return {
        ok: false,
        status: 409,
        error: 'El código fue utilizado simultáneamente; intenta de nuevo.',
      };
    }

    return {
      ok: true,
      status: 200,
      codeId: row.id,
      featureKey: row.feature_key === 'ALL' ? requestedFeature : row.feature_key,
    };
  } catch {
    return {
      ok: false,
      status: 502,
      error: 'Error de conexión al verificar el código en praxos-core.',
    };
  }
};
