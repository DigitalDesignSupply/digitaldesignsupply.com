'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const client = fs.readFileSync(path.join(__dirname, 'heycatch-client.mjs'), 'utf8');
const digest = crypto.createHash('sha256').update(client).digest('base64');
const scriptPolicy = "script-src 'self' https://esm.sh 'sha256-" + digest + "'; connect-src 'self' https://in.heycatch.ai";
// Homepage only: leave third-party network work until the initial page load.
const sdkImport = client.match(/^import \{ analytics \} from ('[^']+');/)[1];
const deferredClient = client.replace(/^import \{ analytics \} from ('[^']+');/, '')
  .replace('const off = analyticsOff();', "if (analyticsOff()) return;\nconst { analytics } = await import("+sdkImport+");\nconst off = analyticsOff();");
const homepageClient = `async function startHeyCatch() {
${deferredClient}
}
const start = () => {
  const run = () => startHeyCatch().catch(() => {});
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, {timeout: 1000});
  else setTimeout(run, 0);
};
if (document.readyState === 'complete') start();
else window.addEventListener('load', start, {once: true});`;
function head(req, {deferred = false} = {}) {
  const internal = /(?:^|;\s*)sf_internal=1(?:;|$)/.test(req?.headers?.cookie || '');
  return (internal ? '<meta name="dds-internal" content="1">' : '') +
    '<script type="module">' + (deferred ? homepageClient : client) + '</script>';
}

const platforms = { x:'x', f:'facebook', i:'instagram', r:'reddit', l:'linkedin',
  t:'tiktok', y:'youtube', h:'threads', p:'pinterest' };
function redirect(pathname) {
  if (!/^\/[a-z0-9]$/.test(pathname)) return null;
  const letter = pathname[1];
  const source = platforms[letter];
  return '/?' + (source ? 'utm_source=' + source + '&' : '') +
    'utm_campaign=heycatch&utm_content=' + letter;
}

// Render uses a syntax-only build. Never make order delivery depend on npm.
let analytics;
try {
  ({ analytics } = require('@heycatch/sdk'));
  analytics.init({ projectKey: 'hck_pk_XmpBQKlJVE8epobdXVntGoeuNFZpN2w1' });
} catch {
  analytics = null;
  console.warn('HeyCatch server analytics unavailable');
}

function permitted(req, enabled) {
  return enabled === true && req.headers.dnt !== '1' && req.headers['sec-gpc'] !== '1' &&
    !/(?:^|;\s*)sf_internal=1(?:;|$)/.test(req.headers.cookie || '');
}

// Guest checkout has no login. Scope an opaque customer ID to this store,
// separately from order access keys. Never send billing or contact details.
function customerId(email, secret = process.env.STRIPE_SECRET_KEY) {
  if (!secret || typeof email !== 'string' || !email.includes('@')) return;
  const key = crypto.hkdfSync('sha256', secret, 'dds-analytics-v1', 'guest-id', 32);
  return 'dds_' + crypto.createHmac('sha256', key).update(email.trim().toLowerCase()).digest('hex');
}
function buyer(session) {
  if (session.metadata?.dds_metrics === 'yes' && session.payment_status === 'paid' && session.amount_total > 0) {
    return customerId(session.customer_details?.email);
  }
}

async function report(event, properties, options, sdk) {
  if (!options.userId || !sdk) return;
  try {
    await sdk.trackEvent(event, properties, options);
  } catch {
    console.warn('HeyCatch outcome unavailable');
  }
}
async function purchase(order, sdk = analytics) {
  const userId = buyer(order.s);
  await report('purchase_completed', {
    value: order.s.amount_total / 100, currency: 'USD', product_ids: order.items.map(item => item.id)
  }, { userId }, sdk);
}

async function customRequest(request, email, sdk = analytics) {
  await report('custom_request_submitted', {}, { userId: customerId(email), request }, sdk);
}

module.exports = { head, scriptPolicy, redirect, permitted, buyer, purchase, customRequest };
