import { verifyAccessToken, parseJsonBody, type ApiRequest, type ApiResponse } from './_security.js';
import { isValidProductId } from './_catalog.js';
import { EXANI_50_BANK } from '../src/exaniBank.js';
import { buildSampleKitPdf, buildReactivos50Pdf, buildNeuroKitPdf, buildNsdrProtocolPdf } from '../src/pdfKitGenerator.js';

export default function handler(req:ApiRequest,res:ApiResponse){
  res.setHeader?.('Cache-Control','private, no-store');
  res.setHeader?.('X-Content-Type-Options','nosniff');
  if(req.method!=='POST')return res.status(405).json({error:'Usa POST.'});
  const {productId,token,asset}=parseJsonBody<{productId?:string;token?:string;asset?:string}>(req);
  const sample=productId==='sample' && asset==='pdf';
  if(!sample){
    if(!isValidProductId(productId)||typeof token!=='string'||token.length>4096)return res.status(403).json({error:'Acceso requerido.'});
    const grant=verifyAccessToken(token);
    if(!grant.valid||grant.productId!==productId)return res.status(403).json({error:'Vuelve a validar tu compra.'});
    if(asset==='bank' && productId==='reactivos-pack')return res.status(200).json({questions:EXANI_50_BANK});
    if(asset==='audio' && (productId==='neuro-kit'||productId==='nsdr-protocol'))return res.status(200).json({authorized:true});
    if(asset!=='pdf')return res.status(400).json({error:'Formato no disponible.'});
  }
  const pdf=sample?buildSampleKitPdf():productId==='reactivos-pack'?buildReactivos50Pdf():productId==='neuro-kit'?buildNeuroKitPdf():buildNsdrProtocolPdf();
  const bytes=Buffer.from(pdf.output('arraybuffer'));
  res.setHeader?.('Content-Type','application/pdf');
  res.setHeader?.('Content-Disposition','attachment; filename="Praxos-'+productId+'.pdf"');
  res.status(200).end?.(bytes);
}
