'use strict';

const {execFileSync} = require('node:child_process');
const key = 'ad8454739ba5dbec7a4e13bc18c593c9';
const keyPath = '/' + key + '.txt';

// Only read a source timestamp for changed content. A redeploy, checkout mtime,
// or server restart is never a page edit. If Render omits Git metadata, the
// release job records the date from its checkout after confirming publication.
function sourceTime() {
  try {
    const date = execFileSync('git', ['show', '-s', '--format=%cI', 'HEAD'], {
      cwd: __dirname, timeout: 2500, stdio: ['ignore', 'pipe', 'ignore']
    }).toString().trim();
    return new Date(date).toISOString().replace('.000Z', 'Z');
  } catch {
    return null;
  }
}

function changes(previous, versions, readTime = sourceTime) {
  const pages = {};
  const pending = new Set(previous.pending || []);
  let modified;
  for (const [route, digest] of Object.entries(versions)) {
    const old = previous.pages[route];
    if (old?.digest === digest) {
      pages[route] = old;
    } else {
      if (modified === undefined) modified = readTime();
      pages[route] = {lastmod: modified, digest};
      pending.add(route);
    }
  }
  for (const route of Object.keys(previous.pages)) {
    if (!pages[route]) pending.add(route);
  }
  return {pages, pending: [...pending]};
}

module.exports = {changes, key, keyPath};
