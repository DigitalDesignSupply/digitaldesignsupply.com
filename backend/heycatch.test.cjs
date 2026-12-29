'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const vm = require('node:vm');
const hc = require('./heycatch.cjs');

test('all reserved single-character paths preserve attribution and other paths are untouched', () => {
  const codes = {x:'x', f:'facebook', i:'instagram', r:'reddit', l:'linkedin',
    t:'tiktok', y:'youtube', h:'threads', p:'pinterest'};
  for (const c of 'abcdefghijklmnopqrstuvwxyz0123456789') {
    const prefix = codes[c] ? 'utm_source=' + codes[c] + '&' : '';
    assert.equal(hc.redirect('/'+c), '/?'+prefix+'utm_campaign=heycatch&utm_content='+c);
  }
  for (const path of ['/', '/xx', '/X', '/x/', '/checkout/return', '/chairs']) assert.equal(hc.redirect(path), null);
});

// Evaluate just the configuration, with a stub in place of the SDK. No network or test visits.
function configure({path='/', hash='', optOut=false, internal=false, navigator={}, buyer}={}) {
  const html = hc.head({headers:{cookie:internal?'sf_internal=1':''}});
  const source = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
  const pin = require('../package.json').dependencies['@heycatch/sdk'];
  assert.match(pin, /^\d+\.\d+\.\d+$/);
  assert(source.startsWith("import { analytics } from 'https://esm.sh/@heycatch/sdk@" + pin + "';"));
  assert(hc.scriptPolicy.includes("'sha256-"+crypto.createHash('sha256').update(source).digest('base64')+"'"));
  const calls = {init:[], people:[], withdrawals:0};
  const analytics = {
    init: value => calls.init.push(value),
    setIdentity: value => calls.people.push(value),
    optOutCapturing: () => calls.withdrawals++
  };
  const document = {
    querySelector: () => html.includes('dds-internal" content="1"') ? {} : null,
    getElementById: id => id==='dds-order' ? {dataset:{buyer}} : {addEventListener: (name, fn) => { calls[name]=fn; }}
  };
  vm.runInNewContext(source.slice(source.indexOf('\n')), {analytics,document,URL,URLSearchParams,navigator,
    window:{addEventListener(){}},localStorage:{getItem:()=>optOut?'1':null},
    location:{origin:'https://digitaldesignsupply.com',pathname:path,hash}});
  assert.equal(calls.init.length,1);
  calls.config = calls.init[0];
  return calls;
}

test('web configuration honors owner exclusion, opt-out and private links', () => {
  const browser = configure({path:'/checkout/return',buyer:'dds_example'});
  const cfg = browser.config;
  assert.equal(cfg.install.framework, 'web');
  assert.equal(cfg.requestBatching,false);
  assert.equal(cfg.site,undefined);
  assert.equal(cfg.apiHost,undefined);
  assert.equal(cfg.maskAllElementAttributes,true);
  assert.equal(cfg.maskAllText,true);
  assert.deepEqual(browser.people,['dds_example']);
  const event = {properties:{$current_url:'https://digitaldesignsupply.com/checkout/return?session_id=cs_live_example',
    $referrer:'https://example.org/private?customer=secret',utm_content:'i',utm_campaign:'heycatch',
    utm_source:'instagram',utm_term:'secret',$elements:[{href:'/recover#cs_live_example'}]},
    $set_once:{$initial_current_url:'https://digitaldesignsupply.com/recover#cs_live_example'}};
  const clean = cfg.beforeSend(event);
  assert(!/secret|cs_live_|session_id|\/private/.test(JSON.stringify(clean)));
  assert.equal(clean.properties.utm_source,'instagram');
  assert.equal(clean.properties.utm_content,'i');
  const landing = 'https://digitaldesignsupply.com/?utm_source=instagram&utm_campaign=heycatch&utm_content=i';
  assert.equal(cfg.beforeSend({properties:{$current_url:landing+'&secret=private'}}).properties.$current_url, landing);
  browser.click();
  assert.equal(browser.withdrawals,1);
  for (const blocked of [{optOut:true},{internal:true},{hash:'#dds-owner'},
      {navigator:{globalPrivacyControl:true}},{navigator:{doNotTrack:'1'}}]) {
    const result = configure({...blocked,buyer:'dds_example'});
    assert.equal(result.config.optOutCapturingByDefault,true);
    assert.equal(result.config.beforeSend({properties:{}}),null);
    assert.deepEqual(result.people,[]);
  }
});

test('server outcomes use the same private ID without sharing customer details or webhook credentials', async t => {
  const prior = process.env.STRIPE_SECRET_KEY;
  process.env.STRIPE_SECRET_KEY = 'fixture-only';
  t.after(()=>{if(prior===undefined) delete process.env.STRIPE_SECRET_KEY; else process.env.STRIPE_SECRET_KEY=prior;});
  const calls=[];
  const sdk={trackEvent:async(...args)=>calls.push(args)};
  const request={headers:{}};
  assert(hc.permitted(request,true));
  assert(!hc.permitted(request,false));
  for (const headers of [{dnt:'1'},{'sec-gpc':'1'},{cookie:'sf_internal=1'}]) assert(!hc.permitted({headers},true));
  const s={payment_status:'paid',amount_total:299,metadata:{dds_metrics:'yes'},
    id:'cs_live_fixture',customer_details:{email:'Guest@example.com',name:'Private Name'}};
  const items=[{id:'chair'}];
  for (const patch of [{payment_status:'unpaid'},{amount_total:0},{metadata:{}},{customer_details:{}}]) {
    await hc.purchase({s:{...s,...patch},items},sdk);
  }
  assert.equal(calls.length,0);
  await hc.purchase({s,items},sdk);
  await hc.customRequest(request,'guest@example.com',sdk);
  assert.equal(calls.length,2);
  assert.equal(calls[0][0],'purchase_completed');
  assert.deepEqual(calls[0][1],{value:2.99,currency:'USD',product_ids:['chair']});
  assert.equal(calls[0][2].request,undefined);
  assert.equal(calls[1][2].request,request);
  assert.match(calls[0][2].userId,/^dds_[0-9a-f]{64}$/);
  assert.equal(calls[0][2].userId,calls[1][2].userId);
  assert(!/example.com|Private Name|cs_live/.test(JSON.stringify(calls)));
  await hc.purchase({s,items},{trackEvent:async()=>{throw Error('offline')}});
});
