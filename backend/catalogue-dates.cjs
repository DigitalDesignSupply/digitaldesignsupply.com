'use strict';

// Store a calendar date, including on either side of a daylight saving change.
const eastern = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'
});
function releaseDay(now = new Date()) {
  return eastern.format(now);
}

// Both the page and the publisher use the same append-only rule. A retired ID
// stays in history, even though the page only links to current listings.
function addReleases(history, catalogue, day) {
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || new Date(day).toISOString().slice(0, 10) !== day) {
    throw Error('Invalid catalogue release date');
  }
  const rows = {...history[day]};
  let changed = false;
  for (const key of ['collections', 'packs']) {
    const known = new Set(Object.values(history).flatMap(entry => entry[key] || []));
    const added = [...new Set(catalogue[key])].filter(id => !known.has(id));
    if (!added.length) continue;
    rows[key] = [...added, ...(rows[key] || [])];
    changed = true;
  }
  return changed ? {...history, [day]: rows} : history;
}

module.exports = {releaseDay, addReleases};
