'use strict';

// Only count transfers recorded since this feature launched. Older checkouts
// include owner tests and can't establish whether a file was delivered.
const since = Date.parse('2026-12-29T02:45:00Z') / 1000;
const marker = /^dds_delivered_(0|[1-9]\d*)$/;
function eligible(s) {
  return s.livemode === true && s.mode === 'payment' && s.status === 'complete' &&
    s.created >= since && s.payment_status === 'paid' && s.amount_total > 0 &&
    s.metadata?.store === 'stagefold-production-v2';
}

const week = 7 * 86400000;
function mondayUTC(time) {
  const date = new Date(time);
  date.setUTCHours(0, 0, 0, 0);
  return date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
}

// Older transfers used "yes". New markers store the day the file actually
// finished, so restarting the server can't publish a partial week.
function recorded(value) {
  return value === 'yes' || (/^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value));
}

function createDeliveryCount(call, orderRef, now = Date.now) {
  let total = 0, expires = 0, pending;

  // One shared background refresh, never a payment API call on the critical
  // path of a page load. Publish only whole snapshots, including after restart.
  async function refresh(cutoff) {
    if (cutoff <= since * 1000) return;
    const query = new URLSearchParams({status:'complete', limit:'100', 'created[gte]':since, 'created[lt]':cutoff/1000});
    let count = 0;
    for (;;) {
      const page = await call('GET', 'checkout/sessions?' + query);
      for (const s of page.data) {
        if (!eligible(s) || s.created >= cutoff/1000) continue;
        for (const [key,value] of Object.entries(s.metadata)) {
          if (marker.test(key) && recorded(value) && (value === 'yes' || Date.parse(value) < cutoff)) count++;
        }
      }
      if (!page.has_more) break;
      const cursor = page.data.at(-1)?.id;
      if (!cursor || cursor === query.get('starting_after')) throw Error('Invalid delivery cursor');
      query.set('starting_after', cursor);
    }
    total = count;
  }

  function current() {
    const time = now();
    if (!pending && time >= expires) {
      const cutoff = mondayUTC(time);
      expires = cutoff + week;
      pending = refresh(cutoff).catch(() => {
        expires = now() + 60000;
        console.warn('Could not refresh the public delivery count');
      }).finally(() => { pending = null; });
    }
    return total;
  }

  // Called only after a verified paid file has finished streaming. Distinct
  // keys let concurrent downloads merge without a read/modify/write race.
  async function record(session, index) {
    const key = 'dds_delivered_' + index;
    if (!eligible(session) || !marker.test(key) || recorded(session.metadata[key])) return;
    const day = new Date(now()).toISOString().slice(0, 10);
    const email = (session.customer_details?.email || session.customer_email || '').trim().toLowerCase();
    if (!email || email.endsWith('@digitaldesignsupply.com')) return;
    const owner = await call('GET', 'account');
    if (email === owner.email?.trim().toLowerCase()) return;
    const form = new URLSearchParams({['metadata[' + key + ']']:day});
    await call('POST', 'checkout/sessions/' + encodeURIComponent(session.id), form,
      'dds-delivery-' + orderRef(session.id) + '-' + index);
  }
  return {current, record};
}
module.exports = createDeliveryCount;
