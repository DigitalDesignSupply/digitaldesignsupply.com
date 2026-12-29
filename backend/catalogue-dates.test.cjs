'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {releaseDay, addReleases} = require('./catalogue-dates.cjs');
const {waitForRelease, record} = require('./record-releases.cjs');

const catalogue = {packs: ['existing', 'new-item', 'new-bundle'], collections: ['/existing', '/new']};
const history = {'2026-12-28': {packs: ['existing'], collections: ['/existing']}};

test('publication dates use Eastern midnight, in winter and summer', () => {
  for (const [utc, expected] of [
    ['2026-12-29T04:59:59Z', '2026-12-28'], ['2026-12-29T05:00:00Z', '2026-12-29'],
    ['2027-06-10T03:59:59Z', '2027-06-09'], ['2027-06-10T04:00:00Z', '2027-06-10']
  ]) assert.equal(releaseDay(new Date(utc)), expected);
});

test('new packs, bundles and collections get one date, including same-day additions', () => {
  const next = addReleases(history, catalogue, '2026-12-29');
  assert.deepEqual(next['2026-12-29'], {packs: ['new-item', 'new-bundle'], collections: ['/new']});
  assert.equal(next['2026-12-28'], history['2026-12-28']);
  const extra = addReleases(next, {packs: ['another', 'another']}, '2026-12-29');
  assert.deepEqual(extra['2026-12-29'].packs, ['another', 'new-item', 'new-bundle']);
  assert.equal(addReleases(extra, {packs: [], collections: []}, '2026-12-30'), extra);
  assert.equal(addReleases(extra, catalogue, '2027-01-01'), extra);
  assert.throws(() => addReleases(next, catalogue, '2027-02-29'));
});

test('only a successful response from the deployed revision can confirm a date', async () => {
  const head = (revision, status) => new Response(null, {status, headers: {
    'X-Catalogue-Revision': revision, 'X-Catalogue-Day': '2026-12-29'
  }});
  const results = [head('old', 200), head('new', 503), head('new', 200)];
  const day = await waitForRelease('new', async (url, options) => {
    assert.equal(options.method, 'HEAD');
    return results.shift();
  }, async () => {});
  assert.equal(results.length, 0);
  assert.equal(day, '2026-12-29');
  await assert.rejects(waitForRelease('failed', async () => head('old', 200), async () => {}));
});

test('concurrent publications merge without changing earlier dates or duplicating writes', async () => {
  let current = history, writes = 0;
  async function api(update) {
    if (!update) return Response.json({
      sha: String(writes), content: Buffer.from(JSON.stringify(current)).toString('base64')
    });
    assert.equal(update.sha, String(writes));
    if (++writes === 1) {
      current = addReleases(current, {packs: ['other-item']}, '2026-12-28');
      return new Response(null, {status: 409});
    }
    current = JSON.parse(Buffer.from(update.content, 'base64').toString());
    return new Response(null, {status: 200});
  }
  assert.equal(await record(catalogue, '2026-12-29', api), true);
  assert.deepEqual(current['2026-12-28'].packs, ['other-item', 'existing']);
  assert.deepEqual(current['2026-12-29'], {collections: ['/new'], packs: ['new-item', 'new-bundle']});
  assert.equal(await record(catalogue, '2026-12-30', api), false);
  assert.equal(writes, 2);
});
