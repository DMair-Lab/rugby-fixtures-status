import {publicStatus,labels,components} from './status-model.mjs';
let last={},requestGeneration=0;
const stamp=value=>value?new Date(value).toLocaleString('en-GB',{timeZone:'Europe/London'})+' (UK time)':'Not yet checked';
function paragraph(parent,text){const p=document.createElement('p');p.textContent=text;parent.append(p);}
function render(data){
 const overall=document.getElementById('overall');overall.className='badge '+data.state;overall.textContent=labels[data.state];
 const list=document.getElementById('components');list.replaceChildren();
 for(const row of data.components){const card=document.createElement('article'),heading=document.createElement('h2'),badge=document.createElement('span');heading.textContent=row.name;badge.className='badge '+row.state;badge.textContent=labels[row.state];card.append(heading,badge);paragraph(card,'Last checked: '+stamp(row.checkedAt));list.append(card);}
 const section=document.getElementById('incident'),body=document.getElementById('incidentDetails');body.replaceChildren();section.hidden=!data.incident;
 if(data.incident){paragraph(body,data.incident.message);paragraph(body,'Affected: '+data.incident.affected.map(id=>components[id]).join(', '));paragraph(body,'Incident updated: '+stamp(data.incident.updatedAt));if(data.incident.restoreAt)paragraph(body,'Expected restoration: '+stamp(data.incident.restoreAt));}
}
async function refresh(){
 const attempt=++requestGeneration;
 try{const response=await fetch('./status.json',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error();const data=await response.json();if(!Array.isArray(data.components))throw Error();if(attempt!==requestGeneration)return;last={checks:Object.fromEntries(data.components.map(row=>[row.id,row])),incident:data.incident?{...data.incident,reviewed:true,estimateConfirmed:true}:null};render(publicStatus(last));document.getElementById('checkNotice').textContent='Status information is refreshed periodically. Unknown status does not itself confirm an outage.';}
 catch{if(attempt!==requestGeneration)return;const checks=Object.fromEntries(Object.keys(components).map(id=>[id,{...last.checks?.[id],state:'unknown'}]));render(publicStatus({...last,checks}));document.getElementById('checkNotice').textContent='Current status could not be confirmed. Previous incident advice is shown where available.';}
}
refresh();setInterval(refresh,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
