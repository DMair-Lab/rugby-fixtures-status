import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {publicStatus,freshnessMs} from '../docs/status-model.mjs';
const unknown=()=>({state:'unknown',checkedAt:null});
const timeValid=(value,now,maxAge)=>typeof value==='string'&&Number.isFinite(Date.parse(value))&&Date.parse(value)<=now&&now-Date.parse(value)<maxAge;
export function monitorState(body,now){
 const a=body?.data?.attributes;
 if(!a||a.paused!==false||!['up','down'].includes(a.status)||!timeValid(a.last_checked_at,now,freshnessMs))return unknown();
 return {state:a.status==='up'?'available':'unavailable',checkedAt:a.last_checked_at};
}
export function receiptState(body,slug,now){
 const checks=body?.checks;
 if(!Array.isArray(checks)||checks.length!==1||checks[0].slug!==slug)return unknown();
 const c=checks[0];
 if(c.status==='down')return {state:'unavailable',checkedAt:new Date(now).toISOString()};
 if(c.status!=='up'||!timeValid(c.last_ping,now,25*60*60*1000))return unknown();
 // This is the time the receipt provider was read, not a fabricated email arrival time.
 return {state:'available',checkedAt:new Date(now).toISOString()};
}
export function websiteState(rows){
 if(rows.some(r=>r.state==='unknown'))return unknown();
 return {state:rows.some(r=>r.state==='unavailable')?'unavailable':'available',checkedAt:rows.map(r=>r.checkedAt).sort()[0]};
}
export async function readJson(url,headers,fetcher=fetch){
 const response=await fetcher(url,{method:'GET',headers,redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('Provider request failed');
 const reader=response.body.getReader();let size=0;const chunks=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>1000000)throw Error('Provider response too large');chunks.push(value);}}
 finally{await reader.cancel();}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function collect(env,fetcher=fetch,now=Date.now()){
 let config;try{config=JSON.parse(env.STATUS_SOURCE_CONFIG||'{}');}catch{config={};}
 const ids=['website','database','calendars'];
 if(ids.some(id=>!/^\d+$/.test(String(config[id]||'')))||!/^[-a-z0-9]+$/.test(config.receiptSlug||'')||!env.BETTERSTACK_READ_TOKEN||!env.HEALTHCHECKS_READ_TOKEN)return {status:publicStatus({},now),ok:false};
 let ok=true;const observed={};
 const rows=await Promise.all(ids.map(async id=>{try{const body=await readJson('https://incidents.betterstack.com/api/v4/monitors/'+config[id],{Authorization:'Bearer '+env.BETTERSTACK_READ_TOKEN},fetcher);observed[id]=body?.data?.attributes?.paused===true||body?.data?.attributes?.status==='paused'?'paused':'not-paused-or-unrecognised';return monitorState(body,now);}catch{ok=false;return unknown();}}));
 let notifications=unknown();try{const body=await readJson('https://healthchecks.io/api/v3/checks/?slug='+config.receiptSlug,{'X-Api-Key':env.HEALTHCHECKS_READ_TOKEN},fetcher);observed.notifications=body?.checks?.length===1&&body.checks[0].slug===config.receiptSlug&&body.checks[0].status==='paused'?'paused':'not-paused-or-unrecognised';notifications=receiptState(body,config.receiptSlug,now);}catch{ok=false;}
 return {status:publicStatus({checks:{website:websiteState(rows.slice(0,2)),calendars:rows[2],notifications}},now),ok,observed};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=await collect(process.env);
 await writeFile(new URL('../docs/status.json',import.meta.url),JSON.stringify(result.status,null,2)+'\n');
 console.log(result.ok?'Provider reads completed; only safe status fields published.':'Provider reads incomplete; affected services are unknown.');
 console.log('Paused source checks: '+Object.values(result.observed||{}).filter(value=>value==='paused').length+'/4.');
 // No raw response, URL, identifier or credential is logged.
}
