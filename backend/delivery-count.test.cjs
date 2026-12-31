'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const createDeliveryCount = require('./delivery-count.cjs');

const tick = () => new Promise(resolve => setImmediate(resolve));
const paid = () => ({
  id:'order1', livemode:true, mode:'payment', status:'complete', payment_status:'paid',
  amount_total:299, created:Date.parse('2026-12-30T18:00:00Z') / 1000,
  customer_email:'buyer@example.test', metadata:{store:'stagefold-production-v2'}
});

test('publish each completed file once on Monday, even across restarts and later re-downloads', async () => {
  const session = paid();
  session.metadata.dds_delivered_0 = 'yes'; // recorded before weekly snapshots
  let time = Date.parse('2027-01-03T23:59:59Z');
  let writes = 0;
  async function call(method, path, form) {
    if (path === 'account') return {email:'owner@example.test'};
    if (method === 'GET') return {data:[session], has_more:false};
    assert.equal(path, 'checkout/sessions/order1');
    for (const [key,day] of form) {
      session.metadata[key.slice(9,-1)] = day;
      writes++;
    }
  }
  const start = () => createDeliveryCount(call, id => id, () => time);
  const counter = start();
  await counter.record(session, '0');
  await counter.record(session, '1');
  assert.equal(session.metadata.dds_delivered_1, '2027-01-03');
  assert.equal(counter.current(), 0);
  await tick();
  assert.equal(counter.current(), 0);
  time += 1000;
  await counter.record(session, '2');
  counter.current();
  await tick();
  assert.equal(counter.current(), 2);
  const restarted = start();
  restarted.current();
  await tick();
  assert.equal(restarted.current(), 2);
  await restarted.record(session, '1');
  assert.equal(writes, 2);
  time += 7 * 86400000;
  restarted.current();
  await tick();
  assert.equal(restarted.current(), 3);
});

test('ignore unpaid, test, internal and unmarked files and keep the last total on a failed page', async () => {
  const good = paid(), bad = paid();
  Object.assign(good.metadata, {dds_delivered_0:'yes', dds_delivered_01:'yes', dds_delivered_2:'no',
    dds_delivered_3:'2026-02-31', dds_delivered_4:'2027-01-15', dds_delivered_5:'', unrelated:'yes'});
  let time = Date.parse('2027-01-04T12:00:00Z'), fail = false, reads = 0, writes = 0;
  const counter = createDeliveryCount(async (method, path) => {
    if (path === 'account') return {email:'owner@example.test'};
    if (method === 'POST') { writes++; return; }
    reads++;
    if (path.includes('starting_after=')) {
      if (fail) throw Error('incomplete');
      return {data:[{...good,id:'order2'}],has_more:false};
    }
    return {data:[{...good,livemode:false},{...good,payment_status:'unpaid'},
      {...good,amount_total:0},{...good,created:1},bad,good],has_more:true};
  }, id => id, () => time);
  for (const customer_email of ['owner@example.test','STAFF@digitaldesignsupply.com','']) {
    await counter.record({...bad,customer_email}, '0');
  }
  assert.equal(writes, 0);
  counter.current();
  counter.current();
  await tick();
  assert.equal(counter.current(), 2);
  assert.equal(reads, 2);
  time += 7 * 86400000;
  fail = true;
  counter.current();
  await tick();
  assert.equal(counter.current(), 2);
  assert.equal(reads, 4);
  fail = false;
  time += 60000;
  counter.current();
  await tick();
  assert.equal(reads, 6);
  assert.equal(counter.current(), 2);
});
