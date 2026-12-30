'use strict';

// Run on the release runner, never in an individual visitor's request.
const {setTimeout: pause} = require('node:timers/promises');
const {firstParagraph} = require('./opening-definitions.cjs');
const {waitForRelease} = require('./record-releases.cjs');
const origin = 'https://digitaldesignsupply.com';

async function verifyLive(openings, revision, request = fetch, wait = pause) {
  async function read(path, method = 'GET') {
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt) await wait(1000 * attempt);
      try {
        const response = await request(origin + path, {
          method, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(12000),
          // DDS excludes bots from its first-party visitor counts.
          headers: {'User-Agent': 'DDS-DefinitionBot/1.0'}
        });
        if (response.status !== 200) throw Error('HTTP ' + response.status);
        return method === 'HEAD' ? response.headers : await response.text();
      } catch (err) {
        if (attempt === 2) throw Error(path + ': ' + err.message);
      }
    }
  }
  const xml = await read('/sitemap.xml');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const expected = new Set([...openings.keys(), '/custom-request', '/licence-and-refunds'].map(path => origin + path));
  const missing = [...expected].filter(url => !urls.includes(url));
  const extra = urls.filter(url => !expected.has(url));
  if (missing.length || extra.length || urls.length !== expected.size) {
    throw Error('Sitemap differs from the release. Missing [' + missing + '], unexpected [' + extra + '] or duplicate URLs.');
  }

  // Only request paths from the checked-out catalogue, never URLs supplied by the network.
  const entries = [...openings];
  const problems = [];
  for (let i = 0; i < entries.length; i += 3) {
    await Promise.all(entries.slice(i, i + 3).map(async ([path, expected]) => {
      try {
        const actual = firstParagraph(path, await read(path));
        if (actual !== expected) throw Error(path + ': live opening differs from the verified release');
      } catch (error) {
        problems.push(error.message);
      }
    }));
  }
  const headers = await read('/changelog', 'HEAD');
  if (headers.get('x-catalogue-revision') !== revision) throw Error('Deployment changed during the opening checks.');
  if (problems.length) throw Error(problems.join('\n'));
  return entries.length;
}

async function run() {
  const {openingParagraphs, catalogue} = require('./production.cjs');
  console.log('Checked rendered definitions on %d pages, including %d items and bundles and %d collections.',
    openingParagraphs.size, catalogue.packs.length, catalogue.collections.length);
  if (process.argv.includes('--live')) {
    const sha = process.env.GITHUB_SHA;
    if (!sha) throw Error('Expected a deployment revision');
    await waitForRelease(sha);
    const count = await verifyLive(openingParagraphs, sha);
    console.log('Verified %d live opening definitions against revision %s.', count, sha);
  }
}

if (require.main === module) run().catch(err => {console.error(err.message); process.exitCode = 1;});
module.exports = {verifyLive};
