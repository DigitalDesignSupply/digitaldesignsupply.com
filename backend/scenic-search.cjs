'use strict';

// Six complete seven-day windows, starting at 00:10 Eastern on December 29.
const start=Date.parse('2026-12-29T05:10:00Z');
const end=Date.parse('2027-02-09T05:10:00Z');

// Runs in the browser. Only a category may leave the page, never the search text.
function classify(referrer,path,params){
 let ref;
 try{ref=new URL(referrer)}catch{return}
 if(!/^https?:$/.test(ref.protocol))return;
 const host=ref.hostname.toLowerCase().replace(/\.$/,'');
 const google=/^(?:www\.)?google\.(?:com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host);
 const bing=/^(?:www\.)?bing\.com$/.test(host);
 const duck=/^(?:(?:www|html|lite)\.)?duckduckgo\.com$/.test(host);
 if(!google&&!bing&&!duck)return;
 if(!(duck?/^\/(?:html\/?|lite\/?)?$/:/^\/(?:search\/?)?$/).test(ref.pathname))return;
 // Campaign keywords can be ad targets. They are never evidence of a person's query.
 for(const key of params.keys()){
  if(/^(?:gclid|gclsrc|dclid|gbraid|wbraid|msclkid|fbclid|gad_source|gad_campaignid|utm_.*)$/i.test(key))return;
 }
 const query=(ref.searchParams.get('q')||'').trim().toLowerCase().replace(/[-_\s]+/g,' ');
 if(!query)return path.replace(/\/$/,'')==='/set-design-assets'?'scenic-page':'hidden';
 if(/\b(?:(?:scenic|set|stage|theatrical|theat(?:er|re)|film set) design(?:er|ers|s)?|scenograph(?:y|er|ers)|stage scenery|theat(?:er|re) scenery|theatrical scenery)\b/.test(query))return 'scenic-query';
}

// The first server-side visit event governs attribution, even on a multi-page visit.
function entry(d,traffic,priorVisit,now){
 if(priorVisit||now<start||now>=end||d.type!=='page_view'||d.page!=='storefront')return {};
 if(!['google','bing','duckduckgo'].includes(traffic.referrer)||traffic.utm_source||traffic.utm_medium||traffic.utm_campaign||traffic.traffic_source!==traffic.referrer)return {};
 return ['scenic-query','scenic-page','hidden'].includes(d.searchEntry)?{searchEntry:d.searchEntry}:{};
}

module.exports={start,end,classify,entry};
