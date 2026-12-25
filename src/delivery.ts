import type {ExaniQuestion} from './preview';
type Product='reactivos-pack'|'neuro-kit'|'nsdr-protocol'|'sample';
async function request(productId:Product,asset:'bank'|'pdf'|'audio'){
  const token=productId==='sample'?undefined:JSON.parse(localStorage.getItem('miguelbot_kit_tokens_v2')||'{}')[productId];
  const res=await fetch('/api/delivery',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId,asset,token})});
  if(!res.ok)throw Error('No se pudo validar la entrega.');
  return res;
}
export async function getBank():Promise<ExaniQuestion[]>{
  const {questions}=await (await request('reactivos-pack','bank')).json();
  if(!Array.isArray(questions)||questions.length!==50)throw Error('Banco incompleto');
  return questions;
}
export async function authorizeAudio(id:Product){
  if(!(await (await request(id,'audio')).json()).authorized)throw Error('Audio no disponible');
}
export async function downloadPdf(id:Product){
  const blob=await (await request(id,'pdf')).blob();
  if(blob.type!=='application/pdf'||await blob.slice(0,5).text()!=='%PDF-')throw Error('PDF no disponible');
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Praxos-'+id+'.pdf';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
export async function generateSampleKitPdf(){
  try{await downloadPdf('sample')}catch{window.alert('No se pudo obtener la muestra. Inténtalo de nuevo.')}
}
