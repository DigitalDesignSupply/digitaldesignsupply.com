'use strict';
// Offline only. Read a complete, paginated batch of Render application logs on stdin.
// Store the returned checkpoint privately. Never commit logs or checkpoint data.
const {createHash}=require('node:crypto');
const {start,end}=require('./scenic-search.cjs');
const weekMs=7*86400000;
const iso=t=>new Date(t).toISOString();
const token=id=>createHash('sha256').update('dds-scenic-2026-12-29/'+id).digest('hex').slice(0,24);
const groups=['scenic-query','scenic-page'];

function counts(rows){
 const added=rows.filter(r=>r.added);
 const unique=items=>new Set(items.map(r=>r.browser)).size;
 const rate=(a,b)=>b?Math.round(10000*a/b)/100:null;
 return {
  visitors:unique(rows),visitorsAdding:unique(added),visitorPercent:rate(unique(added),unique(rows)),
  visits:rows.length,visitsAdding:added.length,visitPercent:rate(added.length,rows.length)
 };
}

function collect({previous,from,until,logs,complete}){
 const last=previous?Date.parse(previous.through):start,stop=Date.parse(until);
 if(previous?.final||previous&&previous.start!==iso(start)||!Number.isFinite(last)||!Number.isFinite(stop)||
    !(Date.parse(from)<=last)||stop<last||stop>end||!Array.isArray(logs)||complete!==true){
  throw Error('Need complete, contiguous coverage within the study window');
 }
 const visits={...previous?.visits};
 const hidden=previous?[...previous.hiddenOtherVisits]:Array(6).fill(0);
 const seen=new Set();
 // The same session can cross a reporting boundary. Always attribute it to its entry week.
 const ordered=logs.map(({timestamp,message})=>{
  const time=Date.parse(timestamp);
  if(!Number.isFinite(time))throw Error('Invalid log time');
  const marker=message.indexOf('SF_EVENT ');
  return {time,event:marker<0?null:JSON.parse(message.slice(marker+9))};
 }).sort((a,b)=>a.time-b.time);
 for(const {time,event:e} of ordered){
  if(!e||time<start||time>=stop||e.page!=='storefront')continue;
  if(e.event!=='analytics_add_to_cart'&&!(e.event==='analytics_page_view'&&e.newVisit&&e.searchEntry))continue;
  if(![e.visitor,e.visit].every(id=>/^[a-f0-9]{32}$/.test(id)))throw Error('Invalid analytics record');
  const key=token(e.visitor+'/'+e.visit);
  if(e.event==='analytics_add_to_cart'){
   if(visits[key]&&e.product)visits[key].added=true;
   continue;
  }
  if(seen.has(key))continue;
  seen.add(key);
  const week=Math.floor((time-start)/weekMs);
  if(e.searchEntry==='hidden'&&time>=last)hidden[week]++;
  if(groups.includes(e.searchEntry)&&!Object.hasOwn(visits,key)){
   visits[key]={browser:token(e.visitor),group:e.searchEntry,week,added:false};
  }
 }
 const all=Object.values(visits);
 function summarize(rows){
  return Object.fromEntries(groups.map(group=>[group,counts(rows.filter(r=>r.group===group))]));
 }
 const weeks=hidden.map((other,i)=>({
  week:i+1,from:iso(start+i*weekMs),until:iso(start+(i+1)*weekMs),complete:stop>=start+(i+1)*weekMs,
  ...summarize(all.filter(r=>r.week===i)),hiddenOtherVisits:other
 })).filter(w=>Date.parse(w.from)<stop);
 // Distinct visitors are counted across the whole period, never summed from weekly totals.
 // Drop the temporary one-way visit keys at the end of the six weeks.
 return {start:iso(start),through:iso(stop),final:stop===end,totals:summarize(all),weeks,
  hiddenOtherVisits:hidden,...(stop===end?{}:{visits})};
}
if(require.main===module){
 const input=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
 console.log(JSON.stringify(collect(input),null,2));
}
module.exports=collect;
