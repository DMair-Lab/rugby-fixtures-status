export const labels={available:'Available',disrupted:'Disrupted',unavailable:'Unavailable',unknown:'Status not confirmed'};
export const components={website:'Website',calendars:'Calendars',notifications:'Notifications'};
export const freshnessMs=15*60*1000;
const validTime=(value,now)=>typeof value==='string'&&Number.isFinite(Date.parse(value))&&Date.parse(value)<=now+60000;
const incidentText={investigating:'We are investigating a service problem.',identified:'The problem has been identified and work to restore service is underway.',monitoring:'Service has been restored and we are checking that it remains stable.',resolved:'This incident has been resolved.'};
// This projection is the public boundary. Never copy diagnostics or arbitrary prose.
export function publicStatus(input={},now=Date.now()){
 const checks=input.checks||{};
 const rows=Object.entries(components).map(([id,name])=>{
  const check=checks[id]||{},checkedAt=validTime(check.checkedAt,now)?check.checkedAt:null;
  const fresh=checkedAt&&now-Date.parse(checkedAt)<freshnessMs;
  return {id,name,state:fresh&&Object.hasOwn(labels,check.state)?check.state:'unknown',checkedAt};
 });
 let state=rows.every(row=>row.state==='unavailable')?'unavailable':rows.some(row=>['unavailable','disrupted'].includes(row.state))?'disrupted':rows.some(row=>row.state==='unknown')?'unknown':'available';
 const source=input.incident;let incident=null;
 if(source?.reviewed===true&&Object.hasOwn(incidentText,source.phase)&&validTime(source.updatedAt,now)){
  incident={phase:source.phase,message:incidentText[source.phase],affected:Object.keys(components).filter(id=>source.affected?.includes(id)),updatedAt:source.updatedAt};
  if(source.estimateConfirmed===true&&validTime(source.restoreAt,Infinity)&&Date.parse(source.restoreAt)>now)incident.restoreAt=source.restoreAt;
  if(['investigating','identified','monitoring'].includes(source.phase)&&state==='available')state='disrupted';
 }
 return {state,components:rows,incident};
}
