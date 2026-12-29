'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {changes, key, keyPath} = require('./sitemap.cjs');
const {publish, submit} = require('./publish-sitemap.cjs');

const before = {pages: {
  '/': {digest: 'home', lastmod: '2026-12-16T12:00:00Z'},
  '/products/chair': {digest: 'first', lastmod: '2026-12-19T12:00:00Z'}
}, pending: []};
const original = {'/': 'home', '/products/chair': 'first'};

test('a rebuild keeps source dates, and only actual edits use the new revision time', () => {
  assert.deepEqual(changes(before, original, () => assert.fail()), before);
  const timestamp = '2026-12-19T18:23:51Z';
  const updated = changes(before, {...original, '/products/chair': 'second'}, () => timestamp);
  assert.equal(updated.pages['/'], before.pages['/']);
  assert.equal(updated.pages['/products/chair'].lastmod, timestamp);
  assert.deepEqual(updated.pending, ['/products/chair']);
  const missing = changes(before, {...original, '/products/table': 'new'}, () => null);
  assert.equal(missing.pages['/products/table'].lastmod, null);
});

test('one verified batch includes new, edited and retired URLs, excluding unchanged pages', async () => {
  const paths = changes(before, {'/': 'updated', '/products/desk': 'new'}, () => '2026-12-20T00:00:00Z').pending;
  const seen = [];
  const origin = 'https://digitaldesignsupply.com';
  await submit([], () => assert.fail());
  await submit(paths, async (url, options) => {
    seen.push(url);
    if (url === origin + keyPath) return new Response(key);
    assert.equal(options.method, 'POST');
    assert.deepEqual(JSON.parse(options.body), {
      host: 'digitaldesignsupply.com', key, keyLocation: origin + keyPath,
      urlList: [origin + '/', origin + '/products/desk', origin + '/products/chair']
    });
    return new Response(null, {status: 202});
  });
  assert.deepEqual(seen, [origin + keyPath, 'https://api.indexnow.org/indexnow']);
  await assert.rejects(submit(paths, async () => new Response('wrong')), /ownership/);
  await assert.rejects(submit(['//another.host/']), /Invalid/);
  await assert.rejects(submit(paths, async url => url === origin + keyPath ?
    new Response(key) : new Response(null, {status: 429})), /429/);
});

test('a rejected notification retains dates and the pending batch for the next run', async () => {
  let state = before, writes = 0;
  const api = async update => {
    if (!update) return Response.json({sha: String(writes), content: Buffer.from(JSON.stringify(state)).toString('base64')});
    assert.equal(update.sha, String(writes++));
    state = JSON.parse(Buffer.from(update.content, 'base64').toString());
    return new Response(null, {status: 200});
  };
  const edited = {...original, '/products/chair': 'revised'};
  await assert.rejects(publish(edited, api, async () => {throw Error('Offline')}), /Offline/);
  assert.deepEqual(state.pending, ['/products/chair']);
  const dates = state.pages;
  await publish(edited, api, async paths => assert.deepEqual(paths, ['/products/chair']));
  assert.deepEqual(state, {pages: dates, pending: []});
  await publish(edited, api, () => assert.fail());
  assert.equal(writes, 2);
});
