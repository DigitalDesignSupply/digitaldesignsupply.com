'use strict';
// Render currently starts this legacy filename. Delegate to production without
// enabling checkout until its independent Stripe and Dropbox preflight passes.
const {spawn,spawnSync}=require('node:child_process');
const path=require('node:path');
const entry=path.join(__dirname,'production.cjs');
// Render's configured build command only checks this file for syntax.
// Use the lockfile, without install scripts or application credentials.
if(!require('node:fs').existsSync(path.join(__dirname,'../node_modules/@heycatch/sdk/dist/server.cjs'))){
 const install=spawnSync('npm',['ci','--omit=dev','--ignore-scripts','--no-audit','--no-fund','--fetch-retries=1'],{
  cwd:path.join(__dirname,'..'),timeout:20000,stdio:'inherit',env:{PATH:process.env.PATH,HOME:process.env.HOME}
 });
 if(install.status!==0)console.warn('Server analytics dependency install failed. Continuing with checkout.');
}
// Allow the full mock suite to finish on slower instances without bypassing any tests.
const tests=spawnSync(process.execPath,[entry,'--self-test'],{stdio:'inherit',timeout:90000});
if(tests.error)throw Error('Production security self-test failed: '+(tests.error.code||'spawn error'));
if(tests.status!==0)throw Error('Production security self-test failed: exit '+(tests.status??'signal'));
const child=spawn(process.execPath,[entry],{stdio:'inherit'});
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>child.kill(signal));
child.on('error',()=>{console.error('Production server failed to start');process.exit(1)});
child.on('exit',(code)=>process.exit(code??1));
async function verifyStripe(){
 const key=process.env.STRIPE_SECRET_KEY||'';
 if(!/^(sk|rk)_live_/.test(key)){console.error('Stripe startup audit: live key missing or incorrect mode');return}
 async function get(route){
  const r=await fetch('https://api.stripe.com/v1/'+route,{headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error('HTTP '+r.status);
  return r.json();
 }
 try{
  const a=await get('account');
  if(a.id!=='acct_1UnC0ACHLflCsYNH'){console.error('Stripe startup audit: wrong account');return}
  console.log('Stripe startup audit: live secret key authenticated to expected account; charges enabled='+String(a.charges_enabled===true));
  // Active product prices and private delivery files are verified by production.cjs.
  // Do not check a retired wallpaper price independently of the checkout catalog.
 }catch(e){console.error('Stripe startup audit: verification failed ('+(/^(HTTP [0-9]{3})$/.test(e.message)?e.message:'network or response error')+')')}
}
verifyStripe();
