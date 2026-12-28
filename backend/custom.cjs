'use strict';
const crypto=require('node:crypto');
const owner=process.env.CUSTOM_REQUEST_TO||'eric.luchen@gmail.com';
const maxBytes=8*1024*1024;
const limits=new Map();
const nextSteps="We'll email you after reviewing your request to confirm whether we can create the item in your chosen formats by your deadline and to give you an exact price. Once the item is ready, we'll email you a link to pay and download your files.";
const price='Custom items cost $15–$50 each, depending on size, turnaround time and level of detail.';
const form=`<style>
#brief{display:grid;gap:18px}#brief label{display:grid;gap:5px;font-weight:650;min-width:0}
#brief input,#brief textarea{font:400 16px/1.45 system-ui;padding:11px;border:1px solid #aab6ae;border-radius:7px;width:100%;min-width:0;color:var(--ink);background:white}
#brief textarea{resize:vertical}#brief small{font-size:14px;font-weight:400;color:#4c5d54}
#brief .pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
#brief h2{margin:5px 0 -5px;font-size:21px}#brief button{justify-self:start;cursor:pointer}
#brief button:disabled{opacity:.65}#notice{color:#95331e;font-weight:600}
.steps{background:#f0f5e8;border-radius:10px;padding:16px 20px;margin:18px 0}
.steps ol{padding-left:20px;margin:6px 0 0}.steps li+li{margin-top:5px}
@media(max-width:580px){#brief .pair{grid-template-columns:1fr}#brief{grid-template-columns:minmax(0,1fr)}}
</style><div class="eyebrow">Custom design assets</div><h1>Request a custom item</h1>
<p>${price} <strong>No payment is due today.</strong></p>
<div class="steps"><strong>What happens next?</strong><ol><li>You'll receive an email confirming we received your request.</li><li>We'll follow up by email to confirm whether we can create the item by your deadline and what it will cost.</li><li>Once it's ready, we'll email you a link to pay and download your files.</li></ol></div>
<form id="brief" action="/custom-request" method="post">
<h2>Tell us about one item</h2>
<label>Item name<input name="item" required maxlength="120" placeholder="e.g. Victorian oak writing desk"></label>
<label>Specifications<textarea name="specs" required maxlength="3500" rows="4" placeholder="Dimensions and units, materials, finishes and details to match"></textarea></label>
<label>File formats and views<input name="formats" required maxlength="300" placeholder="e.g. SketchUp 2024, DXF, transparent PNG"><small>List all formats, software versions and views you need.</small></label>
<label>Needed by<input type="date" name="due" required></label>
<h2>Reference material</h2>
<small>Include at least one link or image. You can provide both.</small>
<label>Supporting links<textarea name="links" rows="2" maxlength="3500" placeholder="One https:// link per line"></textarea></label>
<label>Reference images<input name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp"><small>Up to 5 JPG, PNG or WebP images, 8 MB total. For larger files, include a sharing link above.</small></label>
<label>Additional instructions (optional)<textarea name="notes" rows="3" maxlength="3500" placeholder="Anything else we should know?"></textarea></label>
<h2>Where should we send updates?</h2>
<div class="pair"><label>First name<input name="first" required autocomplete="given-name" maxlength="80"></label><label>Last name<input name="last" required autocomplete="family-name" maxlength="80"></label></div>
<label>Email address<input name="email" required type="email" autocomplete="email" maxlength="200"></label>
<div role="status" id="notice"></div><button class="btn" disabled>Submit request</button>
<noscript>Enable JavaScript to submit your request.</noscript></form><script src="/custom-request.js" defer></script>`;

function client(){
 const f=document.querySelector('#brief'),button=f.querySelector('button'),notice=document.querySelector('#notice');
 const today=new Date();
 f.elements.due.min=new Date(today-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
 button.disabled=false;
 f.onsubmit=async e=>{
  e.preventDefault();
  if(button.disabled)return;
  const data=Object.fromEntries(new FormData(f)),files=[...f.elements.photos.files];
  if(files.length>5||files.reduce((n,x)=>n+x.size,0)>8388608){notice.textContent='Use up to five images totaling 8 MB or less.';return}
  if(!files.length&&!data.links.trim()){notice.textContent='Add a supporting link or image.';return}
  button.disabled=true;notice.textContent='Submitting your request…';
  try{
   data.photos=await Promise.all(files.map(file=>new Promise((resolve,reject)=>{
    const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(file);
   })));
   const response=await fetch('/custom-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
   const result=await response.json();
   if(!response.ok){notice.textContent=result.error;return}
   const section=f.closest('section');
   section.replaceChildren();
   for(const [tag,value] of [['h1','Request received'],['p','Your request number is '+result.id+'.'],['p',result.message],['p',result.steps]]){
    const el=document.createElement(tag);el.textContent=value;section.append(el);
   }
   section.tabIndex=-1;section.focus();window.scrollTo(0,0);
  }catch{notice.textContent='Unable to confirm submission. Check your inbox before trying again.'}
  finally{button.disabled=false}
 };
}
function limited(key,max){
 const now=Date.now();
 for(const [k,b] of limits)if(b.until<=now)limits.delete(k);
 if(limits.size>5000)return true;
 if(!limits.has(key))limits.set(key,{until:now+3600000,n:0});
 return ++limits.get(key).n>max;
}
async function handle(req,res,path,{page,json,headers,surveyHost,upstream}){
 const fail=(status,error)=>json(res,status,{error});
 if(path==='/custom-request.js'){
  res.writeHead(200,{...headers,'Content-Type':'application/javascript'});return res.end('('+client.toString()+')()');
 }
 if(req.method==='GET')return page(res,200,form,'Request a custom item');
 if(req.method!=='POST'||!surveyHost(req)||req.headers.origin!=='https://'+req.headers.host||req.headers['content-type']?.split(';')[0]!=='application/json')return fail(403,'Please open the form from our shop.');
 const ip=req.headers['cf-connecting-ip']||String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',').pop().trim();
 if(limited('ip:'+ip,24))return fail(429,'Please try again in an hour.');
 const cap=11300000;
 if(+req.headers['content-length']>cap)return fail(413,'Images exceed the upload limit.');
 let d;
 try{
  let n=0;const chunks=[];
  for await(const chunk of req){n+=chunk.length;if(n>cap)return fail(413,'Images exceed the upload limit.');chunks.push(chunk)}
  d=JSON.parse(Buffer.concat(chunks).toString());
 }catch{return fail(400,'Check the request and try again.')}
 const fields={first:80,last:80,email:200,item:120,specs:3500,formats:300,due:10,links:3500,notes:3500};
 const b={};
 for(const [k,max] of Object.entries(fields)){
  const v=d?.[k];
  if(typeof v!=='string'||v.length>max||(!v.trim()&&!['links','notes'].includes(k))||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v))return fail(422,'Complete all required fields.');
  b[k]=v.trim();
 }
 if(!/^[a-z0-9_+.'%-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(b.email))return fail(422,'Check your email address.');
 const date=Date.parse(b.due+'T00:00:00Z');
 if(!/^\d{4}-\d\d-\d\d$/.test(b.due)||!Number.isFinite(date)||new Date(date).toISOString().slice(0,10)!==b.due||date<Date.now()-36*3600000)return fail(422,'Choose a valid upcoming date.');
 if(!Array.isArray(d.photos)||d.photos.length>5||(!d.photos.length&&!b.links))return fail(422,'Add a link or up to five images.');
 if(b.links)for(const line of b.links.split(/\r?\n/).filter(x=>x.trim())){
  try{const u=new URL(line.trim());if(!['http:','https:'].includes(u.protocol)||u.username||u.password||/\s/.test(line.trim()))throw Error()}catch{return fail(422,'Use one complete http:// or https:// link per line.')}
 }
 const attachments=[];let size=0;
 for(const content of d.photos){
  if(typeof content!=='string')return fail(422,'Invalid image.');
  const a=Buffer.from(content,'base64');size+=a.length;
  const ext=a.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'png':a.subarray(0,3).toString('hex')==='ffd8ff'?'jpg':a.toString('ascii',0,4)==='RIFF'&&a.toString('ascii',8,12)==='WEBP'?'webp':null;
  if(!ext||a.length<24||a.toString('base64')!==content||size>maxBytes)return fail(422,'Use JPG, PNG or WebP images totaling 8 MB or less.');
  attachments.push({filename:'reference-'+(attachments.length+1)+'.'+ext,content});
 }
 const {RESEND_API_KEY,RECEIPT_FROM}=process.env;
 if(!RESEND_API_KEY||!RECEIPT_FROM)return fail(503,'Email service unavailable. Please try later.');
 if(limited('mail:'+b.email.toLowerCase(),6))return fail(429,'Please try again in an hour.');
 const id='DDS-'+crypto.createHmac('sha256',RESEND_API_KEY).update(JSON.stringify([b,d.photos,new Date().toISOString().slice(0,10)])).digest('hex').slice(0,16).toUpperCase();
 async function send(key,mail){
  try{
   const r=await upstream('Custom request','https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':id+'-'+key},body:JSON.stringify({from:RECEIPT_FROM.replace(/^(?:Studio Supply|Stagefold)(?=\s*<)/i,'Digital Design Supply'),...mail})});
   if(r.ok)return true;
   console.warn('Custom request',id,key,r.status);
  }catch{console.warn('Custom request',id,key,'unavailable')}
  return false;
 }
 const text=['Review request '+id,'Reply to confirm feasibility, deadline and price. When complete, send the payment and download link.', 'Customer: '+b.first+' '+b.last,'Email: '+b.email,'Needed by: '+b.due,'Item: '+b.item,'Specifications: '+b.specs,'Formats: '+b.formats,'References: '+b.links,'Notes: '+b.notes].join('\n\n');
 if(!await send('owner',{to:[owner],reply_to:b.email,subject:'Custom item request '+id+' · due '+b.due,text,attachments}))return fail(503,'We could not confirm receipt. Please try again later.');
 const sent=await send('customer',{to:[b.email],reply_to:owner,subject:'Digital Design Supply received your request '+id,text:['Thank you for your custom item request. Your reference is '+id+'.','Requested delivery date: '+b.due,'This confirms receipt only. Your deadline is pending review. '+price+' No payment is due now.',nextSteps,'Reply to this email if you need to update your request.','Digital Design Supply'].join('\n\n')});
 return json(res,200,{id,steps:nextSteps,message:sent?'Check your inbox for a confirmation email. Your deadline is pending review.':'We received your request but could not confirm the email was sent. Keep your request number. There is no need to resubmit.'});
}
module.exports=handle;
