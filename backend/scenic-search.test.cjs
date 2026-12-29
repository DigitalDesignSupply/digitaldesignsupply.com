'use strict';
const assert=require('node:assert/strict');
const {start,end,classify,entry}=require('./scenic-search.cjs');
const collect=require('./scenic-report.cjs');
const iso=t=>new Date(t).toISOString();
const week=7*86400000;
assert.equal(end-start,6*week);
const source='https://www.google.com/';
const tag=(ref,path='/chairs',params='')=>classify(ref,path,new URLSearchParams(params));
for(const phrase of ['scenic design','theatre set design','stage designers','scenography','film set design']){
 assert.equal(tag(source+'search?q='+encodeURIComponent(phrase)),'scenic-query');
}
assert.equal(tag('https://www.bing.com/search?q=Scenic+Designer'),'scenic-query');
assert.equal(tag('https://duckduckgo.com/?q=set-design'),'scenic-query');
assert.equal(tag(source,'/set-design-assets'),'scenic-page');
assert.equal(tag(source),'hidden');
for(const ref of ['',source+'search?q=office+chair','https://mail.google.com/',source+'maps',
 'https://google.com.unrelated.example/','https://digitaldesignsupply.com/']){
 assert.equal(tag(ref,'/set-design-assets'),undefined);
}
for(const param of ['gclid=1','msclkid=1','utm_medium=cpc','utm_term=scenic+design']){
 assert.equal(tag(source,'/set-design-assets',param),undefined);
}
const d={type:'page_view',page:'storefront',searchEntry:'scenic-query'};
const traffic={traffic_source:'google',referrer:'google'};
assert.deepEqual(entry(d,traffic,null,start),{searchEntry:'scenic-query'});
for(const args of [[d,traffic,null,start-1],[d,traffic,null,end],[d,traffic,'existing',start],
 [{...d,type:'add_to_cart'},traffic,null,start],[{...d,searchEntry:'arbitrary'},traffic,null,start],
 [d,{...traffic,utm_medium:'cpc'},null,start],[d,{...traffic,referrer:'internal'},null,start]]){
 assert.deepEqual(entry(...args),{});
}
function row(ms,visitor,visit,group){
 return {timestamp:iso(start+ms),message:'SF_EVENT '+JSON.stringify({
  visitor:visitor.repeat(32),visit:visit.repeat(32),page:'storefront',
  ...(group?{event:'analytics_page_view',searchEntry:group,newVisit:true}:
    {event:'analytics_add_to_cart',product:'amish-shaker-chair',referrer:'internal'})
 })};
}
const logs=[row(1,'a','1','scenic-query'),row(2,'a','1'),row(3,'a','1'),
 row(4,'a','2','scenic-query'),row(5,'b','3','scenic-query'),row(6,'b','4'),
 row(7,'c','5','hidden'),row(8,'c','5'),row(week-5,'d','6','scenic-page')];
const first=collect({from:iso(start),until:iso(start+week),complete:true,logs:[...logs,...logs].reverse()});
assert.deepEqual(first.totals['scenic-query'],{visitors:2,visitorsAdding:1,visitorPercent:50,
 visits:3,visitsAdding:1,visitPercent:33.33});
assert.equal(first.totals['scenic-page'].visitorsAdding,0);
assert.equal(first.hiddenOtherVisits[0],1);
assert(!JSON.stringify(first).includes('a'.repeat(32)));
const final=collect({from:iso(start),until:iso(end),previous:first,complete:true,
 logs:[...logs,row(week+1,'d','6'),row(week+2,'a','7','scenic-query'),row(6*week,'b','3')]});
assert.equal(final.totals['scenic-query'].visitors,2);
assert.equal(final.totals['scenic-query'].visitorsAdding,1);
assert.equal(final.weeks[0]['scenic-page'].visitsAdding,1);
assert.equal(final.weeks[1]['scenic-page'].visitPercent,null);
assert.equal(final.hiddenOtherVisits[0],1);
assert.equal(final.visits,undefined);
assert.throws(()=>collect({from:iso(start+1),until:iso(end),complete:true,logs:[]}));
assert.throws(()=>collect({from:iso(start),until:iso(end),complete:false,logs:[]}));
console.log('Scenic attribution, cutoffs, visit matching and weekly deduplication passed');
