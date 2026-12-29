import { analytics } from 'https://esm.sh/@heycatch/sdk@0.8.6';

function analyticsOff() {
  try {
    return document.querySelector('meta[name="dds-internal"]') !== null ||
      location.hash === '#dds-owner' || location.hash === '#dds-check-tag' ||
      navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' ||
      localStorage.getItem('sf-analytics-off') === '1';
  } catch {
    return true;
  }
}

// Keep search terms, arbitrary query values, full referrers and order links
// out of SDK payloads, including the initial properties on a returning visit.
const platforms = new Set(['x','facebook','instagram','reddit','linkedin','tiktok','youtube','threads','pinterest','google','bing','duckduckgo','newsletter','email','chatgpt']);
function clean(fields) {
  if (!fields || typeof fields !== 'object') return;
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value !== 'string') {
      clean(value);
      continue;
    }
    if (/search_keyword|search_term|(?:fbclid|gclid|msclkid|dclid|ttclid|utm_term|utm_id)$/i.test(key)) {
      delete fields[key];
    } else if (/utm_(source|campaign|medium|content)$/i.test(key)) {
      const allowed = /source$/.test(key) ? platforms.has(value) :
        /campaign$/.test(key) ? value === 'heycatch' :
        /medium$/.test(key) ? /^(organic|social|email|referral|paid-social|paid-search|cpc)$/.test(value) :
        /^[a-z0-9]$/.test(value);
      if (!allowed) delete fields[key];
    } else if (/^https?:\/\//i.test(value)) {
      try {
        const url = new URL(value);
        const ours = url.origin === location.origin && !/referrer/i.test(key);
        fields[key] = url.origin + (ours ? url.pathname : '/');
        if (ours && url.searchParams.get('utm_campaign') === 'heycatch') {
          const tags = new URLSearchParams();
          const source = url.searchParams.get('utm_source');
          if (platforms.has(source)) tags.set('utm_source', source);
          tags.set('utm_campaign', 'heycatch');
          const code = url.searchParams.get('utm_content');
          if (/^[a-z0-9]$/.test(code || '')) tags.set('utm_content', code);
          fields[key] += '?' + tags;
        }
      } catch { delete fields[key]; }
    } else if (/cs_(live|test)_|\/recover#|session_id=/.test(value)) {
      delete fields[key];
    }
  }
}

const off = analyticsOff();
const sensitive = /^\/(checkout|recover|feedback|custom-request|download)(\/|$)/.test(location.pathname);
analytics.init({
  projectKey: 'hck_pk_XmpBQKlJVE8epobdXVntGoeuNFZpN2w1',
  install: { framework: 'web', agent: 'codex' },
  requestBatching: false,
  // DDS promises no raw IP retention and honors the existing browser opt-out.
  collectIp: false,
  cookieExpirationDays: 30,
  optOutCapturingByDefault: off,
  respectDnt: true,
  maskAllText: sensitive,
  maskAllElementAttributes: sensitive,
  beforeSend(event) {
    if (!event || off || analyticsOff()) return null;
    clean(event.properties);
    clean(event.$set);
    clean(event.$set_once);
    return event;
  }
});

const buyer = document.getElementById('dds-order')?.dataset.buyer;
if (!off && buyer) analytics.setIdentity(buyer);
function withdraw() {
  try { localStorage.setItem('sf-analytics-off', '1'); } catch {}
  analytics.optOutCapturing();
}
document.getElementById('sf-analytics-toggle')?.addEventListener('click', withdraw);
window.addEventListener('storage', e => {
  if (e.key === 'sf-analytics-off' && e.newValue === '1') withdraw();
});
