import { getUaaCycleContext } from '../shared/examCycle.js';

export type ProductId = 'neuro-kit' | 'reactivos-pack' | 'nsdr-protocol';

export interface ProductSpec {
  id: ProductId;
  name: string;
  badge: string;
  tagline: string;
  priceMxn: number;
  compareAtMxn: number;
  ctaLabel: string;
  featured?: boolean;
  deliverables: string[];
}

const parsePrice = (envVal: string | undefined, fallback: number): number => {
  const n = Number(envVal);
  if (!Number.isFinite(n) || n < 10) return fallback;
  return Math.round(n);
};

export const getServerCatalog = (now: Date = new Date()): Record<ProductId, ProductSpec> => {
  const cycle = getUaaCycleContext(now);
  return {
    'neuro-kit': {
      id: 'neuro-kit',
      name: 'Kit de Neuro-Aprendizaje',
      badge: 'PDF + Audio WAV',
      tagline:
        'Planea una sesión, explica un concepto sin apuntes y comprueba lo aprendido con cuatro plantillas y ejemplos resueltos.',
      priceMxn: parsePrice(process.env.PRICE_NEURO_KIT_MXN, 99),
      compareAtMxn: 0,
      ctaLabel: 'Pagar con Stripe y Descargar',
      deliverables: [
        'PDF Cuaderno Visual + 4 Plantillas + Casos Resueltos (14 págs.)',
        'Pista estéreo opcional de 3 min, sin voz (.wav)',
        'Reproductor integrado en la plataforma',
      ],
    },
    'reactivos-pack': {
      id: 'reactivos-pack',
      name: 'Banco de 50 Reactivos EXANI-II',
      badge: `Edición ${cycle.targetAdmissionYear}`,
      tagline: `Práctica independiente ${cycle.targetAdmissionYear}. Incluye 50 ejercicios en cuatro áreas, hoja de respuestas, formulario y soluciones.`,
      priceMxn: parsePrice(process.env.PRICE_REACTIVOS_PACK_MXN, 149),
      compareAtMxn: 0,
      ctaLabel: 'Comprar Pack con Stripe',
      featured: true,
      deliverables: [
        'PDF Examen 50 Reactivos + Hoja Burbujas + Formulario + Solucionario (25 págs.)',
        'Simulador por área, 50 preguntas en total',
        'Hoja de análisis de errores y próxima práctica',
      ],
    },
    'nsdr-protocol': {
      id: 'nsdr-protocol',
      name: 'Guía para llegar con calma al examen',
      badge: 'Audio WAV + Guía PDF',
      tagline:
        'Audio de calma y manual práctico con instrucciones escritas, cuatro situaciones de examen y tarjeta de bolsillo de 60 segundos para el día del examen.',
      priceMxn: parsePrice(process.env.PRICE_NSDR_PROTOCOL_MXN, 79),
      compareAtMxn: 0,
      ctaLabel: 'Obtener Audio y Guía',
      deliverables: [
        'Pista instrumental estéreo de 4 min (.wav)',
        'PDF Manual Práctico + Diagramas + Tarjeta de Bolsillo (10 págs.)',
        'Instrucciones escritas y reproductor web sin narración',
      ],
    },
  };
};

export const isValidProductId = (value: unknown): value is ProductId => {
  return value === 'neuro-kit' || value === 'reactivos-pack' || value === 'nsdr-protocol';
};
