'use strict';

// Run by GitHub Actions only. No repository credentials on the storefront.
const {setTimeout: pause} = require('node:timers/promises');
const {addReleases} = require('./catalogue-dates.cjs');

async function waitForRelease(revision, request = fetch, wait = pause) {
  for (let attempt = 0; attempt < 40; attempt++) {
    if (attempt) await wait(8000);
    const response = await request('https://digitaldesignsupply.com/changelog', {
      method: 'HEAD', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(6000)
    }).catch(() => null);
    if (response?.ok && response.headers.get('x-catalogue-revision') === revision) {
      return response.headers.get('x-catalogue-day');
    }
  }
  throw Error('This revision was not observed on the live storefront. No release dates saved.');
}

async function record(catalogue, day, api) {
  // Read the latest ledger, even when a second push landed during deployment.
  // A concurrent edit causes a conflict. Merge again without replacing it.
  for (let attempt = 0; attempt < 4; attempt++) {
    const file = await api();
    if (!file.ok) throw Error('Reading catalogue dates failed: HTTP ' + file.status);
    const {sha, content} = await file.json();
    const history = JSON.parse(Buffer.from(content, 'base64').toString('utf8'));
    const next = addReleases(history, catalogue, day);
    if (next === history) return false;
    const saved = await api({
      message: 'Record first catalogue releases for ' + day,
      branch: 'main', sha,
      content: Buffer.from(JSON.stringify(next, null, 2) + '\n').toString('base64')
    });
    if (saved.ok) return true;
    if (saved.status !== 409) throw Error('Saving catalogue dates failed: HTTP ' + saved.status);
  }
  throw Error('Repeated conflicts while recording catalogue dates');
}

async function publish() {
  const {GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_TOKEN, GITHUB_REF} = process.env;
  if (!GITHUB_TOKEN || !GITHUB_SHA || !GITHUB_REPOSITORY || GITHUB_REF !== 'refs/heads/main') {
    throw Error('Run from the main branch release workflow');
  }
  const {catalogue} = require('./production.cjs');
  const day = await waitForRelease(GITHUB_SHA);
  const url = `https://api.github.com/repos/${GITHUB_REPOSITORY}/contents/backend/catalogue-releases.json`;
  const api = url => update => fetch(update ? url : url + '?ref=main', {
    method: update ? 'PUT' : 'GET',
    headers: {Authorization: 'Bearer ' + GITHUB_TOKEN, 'Content-Type': 'application/json'},
    body: JSON.stringify(update), signal: AbortSignal.timeout(15000), redirect: 'error'
  });
  const saved = await record(catalogue, day, api(url));
  console.log('Confirmed storefront revision', GITHUB_SHA, day, saved ? 'Dates saved.' : 'All dates already recorded.');
  const history = url.replace('catalogue-releases.json', 'sitemap-history.json');
  await require('./publish-sitemap.cjs').publish(require('./production.cjs').versions, api(history));
}

if (require.main === module) publish().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = {waitForRelease, record};
