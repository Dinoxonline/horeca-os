// Fixed, preview-only, server-to-server Odoo read connector.
// Never trust a client-supplied URL, method, model, key, query or workspace.
export const collections=['venues','rooms','tables','stations','products','plans','registers','concepts'];
const tokenPattern=/^[a-f0-9]{64}$/;
export function getBridgeConfig(env){
  if(env.VERCEL_ENV!=='preview'||env.HORECA_ODOO_TEST_ENABLED!=='1')return null;
  let url;
  try{url=new URL(env.HORECA_ODOO_TEST_URL)}catch{throw new Error('configuration')}
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/'||url.port)throw new Error('configuration');
  if(!tokenPattern.test(env.HORECA_ODOO_TEST_TOKEN||''))throw new Error('configuration');
  return {url:new URL('/horeca-os/bridge/v1/snapshot',url).href,key:env.HORECA_ODOO_TEST_TOKEN};
}
const str=x=>typeof x==='string'&&x.length<=1000;
const id=x=>Number.isSafeInteger(x)&&x>0;
const num=x=>typeof x==='number'&&Number.isFinite(x);
const bool=x=>typeof x==='boolean';
const nId=x=>x===null||id(x);
const fields={
 venues:{id,name:str},
 rooms:{id,name:str,venue:id,kind:str,routing:bool,kitchen:nId,bar:nId,event:bool},
 tables:{id,number:str,room:id,seats:num,access:str,payment:str,override:bool,event_override:bool},
 stations:{id,name:str,venue:id,kind:str,open:bool,fallback:nId},
 products:{id,name:str,price:num,kind:x=>x===null||str(x),allergens:x=>x&&typeof x==='object'&&!Array.isArray(x)},
 plans:{id,name:str,adult:num,child:num,weekend:bool,weekend_adult:num,weekend_child:num,minutes:num,limit:num,interval:num,venue_ids:x=>Array.isArray(x)&&x.length<=1500&&x.every(id),pos:bool,qr:bool,booking:bool,rules:x=>Array.isArray(x)&&x.length<=1500},
 registers:{id,name:str,brand:str,receipt_applied:bool},
 concepts:{id,name:str,venue:id,online:bool,waitlist:bool,deposit_mode:str}
};
const allergenKeys=['gluten','crustaceans','egg','fish','peanut','soy','milk','nuts','celery','mustard','sesame','sulphite','lupin','molluscs'];
const states=['unknown','contains','possible','reviewed_absent'];
function select(obj,validators){
 if(!obj||typeof obj!=='object'||Array.isArray(obj))throw new Error('payload');
 const result={};
 for(const [key,valid] of Object.entries(validators)){
   if(!valid(obj[key]))throw new Error('payload');
   result[key]=obj[key];
 }
 return result;
}
export function normalizeSnapshot(payload){
 if(payload?.schema!==1||payload.mode!=='test-readonly'||!str(payload.captured))throw new Error('payload');
 const result={schema:1,mode:'test-readonly',captured:payload.captured};
 for(const key of collections){
   if(!Array.isArray(payload[key])||payload[key].length>1500)throw new Error('payload');
   result[key]=payload[key].map(row=>select(row,fields[key]));
 }
 for(const p of result.products)p.allergens=Object.fromEntries(allergenKeys.map(k=>[k,states.includes(p.allergens[k])?p.allergens[k]:'unknown']));
 for(const p of result.plans)p.rules=p.rules.map(r=>select(r,{product:id,mode:x=>['included','surcharge','paid','hidden'].includes(x),surcharge:num,pos:bool,qr:bool}));
 return result;
}
export async function fetchOdooSnapshot(config, fetcher=fetch){
 const res=await fetcher(config.url,{method:'GET',headers:{'X-Horeca-Test-Key':config.key,'Accept':'application/json'},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
 if(!res.ok||!res.headers.get('content-type')?.includes('application/json'))throw new Error('upstream');
 // Bound streamed body size before JSON decoding (do not trust content-length alone).
 const reader=res.body.getReader(), chunks=[];
 let size=0;
 try{
   while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>6_000_000){await reader.cancel();throw new Error('size')}chunks.push(value)}
 }finally{reader.releaseLock()}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength}
 return normalizeSnapshot(JSON.parse(new TextDecoder().decode(bytes)));
}
