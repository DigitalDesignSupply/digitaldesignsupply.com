'use strict';

// This module runs only in the main-branch publisher, after waitForRelease.
const {key, keyPath, changes} = require('./sitemap.cjs');
const site = new URL('https://digitaldesignsupply.com');

async function submit(paths, request = fetch) {
  if (!paths.length) return;
  if (paths.length > 10000 || paths.some(path => !/^\/[a-z0-9/-]*$/.test(path) || path.startsWith('//'))) {
    throw Error('Invalid IndexNow batch');
  }
  const keyLocation = site.origin + keyPath;
  const proof = await request(keyLocation, {
    redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(15000)
  });
  if (proof.status !== 200 || (await proof.text()).trim() !== key) {
    throw Error('IndexNow ownership file did not match the live site');
  }
  const urlList = paths.map(path => site.origin + path);
  const response = await request('https://api.indexnow.org/indexnow', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
    headers: {'Content-Type': 'application/json; charset=utf-8'},
    body: JSON.stringify({host: site.host, key, keyLocation, urlList})
  });
  if (![200, 202].includes(response.status)) throw Error('IndexNow HTTP ' + response.status);
  console.log('IndexNow HTTP', response.status, 'for', paths.length, 'URLs in one POST.');
}

// A retry reads the current ledger, even if the workflow checked out an older
// copy. Save new dates independently of IndexNow availability. A rejected batch
// stays pending until the next run. Never overwrite a concurrent ledger change.
async function publish(versions, api, notify = submit) {
  const file = await api();
  if (!file.ok) throw Error('Reading sitemap history failed: HTTP ' + file.status);
  const {sha, content} = await file.json();
  const previous = JSON.parse(Buffer.from(content, 'base64').toString('utf8'));
  const next = changes(previous, versions);
  if (!next.pending.length) return console.log('No changes to indexed content.');
  if (Object.values(next.pages).some(page => !page.lastmod)) throw Error('Missing source revision timestamp');
  let failure;
  try {
    await notify(next.pending);
    next.pending = [];
  } catch (error) {
    failure = error;
  }
  if (JSON.stringify(next) !== JSON.stringify(previous)) {
    const saved = await api({
      branch: 'main', sha,
      message: 'Record sitemap dates and IndexNow submission state',
      content: Buffer.from(JSON.stringify(next, null, 2) + '\n').toString('base64')
    });
    if (!saved.ok) throw Error('Saving sitemap history failed: HTTP ' + saved.status);
    console.log('Saved sitemap history for', Object.keys(next.pages).length, 'pages.');
  }
  if (failure) throw failure;
}

module.exports = {submit, publish};
