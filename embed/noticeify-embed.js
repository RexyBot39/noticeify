/**
 * Noticeify — embed/noticeify-embed.js
 *
 * Single-file consent banner for sites other than 39DG. Built into
 * backend/public/noticeify.js (see embed/build.sh) and served by the API at
 * GET /api/v1/embed/noticeify.js.
 *
 * This entry deliberately does NOT import core/consent-loader.js,
 * core/consent-logger.js or registry/vendor-registry.js: those carry the
 * 39DG vendor list and the 39DG logging endpoint. It reuses only the
 * site-neutral modules (Consent Mode, storage, GPC, banner UI) and adds its
 * own logger that posts to POST /api/v1/embed/consent on the same API that
 * served this script.
 *
 * Embed tag (first <script> in <head>):
 *
 *   <script src="https://<api-host>/api/v1/embed/noticeify.js"
 *     data-client-id="nfy_discovate_prod"
 *     data-privacy-url="https://discovate.ai/privacy"
 *     async></script>
 *
 * Optional attributes:
 *   data-api          — API origin (default: origin of the script src)
 *   data-site-name    — name shown in the preference center (default: hostname)
 *   data-cookie-url   — cookie policy link (default: hidden)
 *   data-choices-url  — "Your Privacy Choices" link (default: hidden)
 *   data-gtm          — GTM container ID; loaded after Consent Mode defaults
 *   data-ga4          — GA4 measurement ID; loaded once analytics is granted
 */

import { setConsentModeDefaults, updateConsentMode } from '../core/consent-mode.js';
import { saveConsent, loadConsent, clearConsent }    from '../core/consent-storage.js';
import { isGPCEnabled, getGPCDefaults }              from '../core/gpc.js';
import { pushConsentEvent, buildDataLayerPayload }   from '../gtm/gtm-consent-config.js';
import { showBanner, openPreferenceCenter }          from '../core/consent-ui.js';

const SDK_VERSION = 'embed-1.0.0';
const QUEUE_KEY   = 'nfy_embed_log_queue';
const SENT_KEY    = 'nfy_embed_sent_ids';
const MAX_AGE_MS  = 7 * 24 * 60 * 60 * 1000;
const NO_CATEGORIES = {
  functional: false, analytics: false, marketing: false,
  personalization: false, support: false, media: false,
};

// ---------------------------------------------------------------------------
// Config from the script tag
// ---------------------------------------------------------------------------

const scriptEl = document.currentScript ||
  document.querySelector('script[data-client-id][src*="noticeify"]');

function attr(name) {
  const v = scriptEl && scriptEl.getAttribute(name);
  return v && v.trim() ? v.trim() : '';
}

function scriptOrigin() {
  try { return new URL(scriptEl.src).origin; } catch (_) { return ''; }
}

const config = {
  clientId:   attr('data-client-id'),
  api:        (attr('data-api') || scriptOrigin()).replace(/\/+$/, ''),
  siteName:   attr('data-site-name') || location.hostname.replace(/^www\./, ''),
  privacyUrl: attr('data-privacy-url'),
  cookieUrl:  attr('data-cookie-url'),
  choicesUrl: attr('data-choices-url'),
  gtm:        attr('data-gtm'),
  ga4:        attr('data-ga4'),
};

let currentConsent = null;
let gpcDetected    = false;
const loaded       = new Set();
const callbacks    = [];

// ---------------------------------------------------------------------------
// Logging — POST /api/v1/embed/consent, with a retry queue
// ---------------------------------------------------------------------------

function readJson(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch (_) { return fallback; }
}
function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
}

function markSent(consentId) {
  const ids = readJson(SENT_KEY, []);
  if (!ids.includes(consentId)) ids.push(consentId);
  writeJson(SENT_KEY, ids.slice(-100));
}
function wasSent(consentId) {
  return readJson(SENT_KEY, []).includes(consentId);
}

function enqueue(payload) {
  const now = Date.now();
  const queue = readJson(QUEUE_KEY, [])
    .filter(p => now - Date.parse(p.sentAt) < MAX_AGE_MS)
    .slice(-19);
  queue.push(payload);
  writeJson(QUEUE_KEY, queue);
}

function buildPayload(record) {
  return {
    consentId:      record.consentId,
    clientId:       config.clientId,
    version:        record.version,
    timestamp:      record.timestamp,
    source:         record.source,
    gpcDetected:    record.gpcDetected === true,
    categories:     record.categories,
    pageUrl:        location.href,
    referrer:       document.referrer || null,
    userAgent:      navigator.userAgent || null,
    language:       navigator.language || null,
    doNotTrack:     navigator.doNotTrack === '1' || navigator.doNotTrack === 'yes',
    viewportWidth:  window.innerWidth  || null,
    viewportHeight: window.innerHeight || null,
    sdkVersion:     SDK_VERSION,
    sentAt:         new Date().toISOString(),
  };
}

async function send(payload, useBeacon) {
  if (!config.api || !config.clientId) return false;
  const url  = config.api + '/api/v1/embed/consent';
  const body = JSON.stringify(payload);

  if (useBeacon && navigator.sendBeacon) {
    // text/plain keeps the beacon a CORS "simple" request (no preflight).
    return navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }));
  }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    });
    // 4xx other than 429 will never succeed on retry — drop instead of queueing.
    return res.ok || (res.status >= 400 && res.status < 500 && res.status !== 429);
  } catch (_) {
    return false;
  }
}

function logRecord(record) {
  if (!record || !record.consentId || wasSent(record.consentId)) return;
  const payload = buildPayload(record);
  send(payload).then(ok => ok ? markSent(record.consentId) : enqueue(payload));
}

function logWithdrawal() {
  const now = new Date().toISOString();
  const payload = {
    consentId:   'nfy_' + Date.now().toString(36) + '_withdraw',
    clientId:    config.clientId,
    version:     'withdrawal',
    timestamp:   now,
    source:      'withdrawal',
    gpcDetected,
    categories:  null,
    pageUrl:     location.href,
    referrer:    document.referrer || null,
    userAgent:   navigator.userAgent || null,
    sdkVersion:  SDK_VERSION,
    sentAt:      now,
  };
  send(payload).then(ok => { if (!ok) enqueue(payload); });
}

async function drainQueue() {
  const queue = readJson(QUEUE_KEY, []);
  if (!queue.length) return;
  const remaining = [];
  for (const payload of queue) {
    if (wasSent(payload.consentId)) continue;
    if (Date.now() - Date.parse(payload.sentAt) > MAX_AGE_MS) continue;
    if (await send(payload)) markSent(payload.consentId);
    else remaining.push(payload);
  }
  writeJson(QUEUE_KEY, remaining);
}

// ---------------------------------------------------------------------------
// Optional Google tags (only when the site sets them on the script tag)
// ---------------------------------------------------------------------------

function loadScript(src) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function loadVendors(categories) {
  if (config.gtm && !loaded.has('gtm')) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    loadScript('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(config.gtm));
    loaded.add('gtm');
  }
  if (config.ga4 && categories && categories.analytics === true && !loaded.has('ga4')) {
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(config.ga4));
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', config.ga4);
    loaded.add('ga4');
  }
}

// ---------------------------------------------------------------------------
// Banner text — adapt the shared UI to this site
//
// core/consent-ui.js renders into an open shadow root on #cg-ui. Its links
// and preference-center copy are written for 39DG, so they are rewritten
// here after render rather than changing the shared file.
// ---------------------------------------------------------------------------

function setLink(root, path, url) {
  root.querySelectorAll(`a[href="${path}"]`).forEach(a => {
    if (url) {
      a.setAttribute('href', url);
      return;
    }
    // Hide the link and the "·" separator next to it.
    const prev = a.previousElementSibling;
    const next = a.nextElementSibling;
    if (prev && prev.textContent.trim() === '·') prev.remove();
    else if (next && next.textContent.trim() === '·') next.remove();
    a.remove();
  });
}

function adaptUi() {
  const host = document.getElementById('cg-ui');
  const root = host && host.shadowRoot;
  if (!root) return;

  setLink(root, '/privacy-policy',  config.privacyUrl);
  setLink(root, '/cookie-policy',   config.cookieUrl);
  setLink(root, '/privacy-choices', config.choicesUrl);

  const desc = root.getElementById('cg-pref-desc');
  if (desc && desc.dataset.nfyAdapted !== '1') {
    desc.textContent = 'Strictly necessary cookies are always active. Your choices apply to ' +
      config.siteName + ' and are saved for 365 days.';
    desc.dataset.nfyAdapted = '1';
  }

  root.querySelectorAll('.cg-pref-row-vendors').forEach(el => {
    if (el.dataset.nfyAdapted === '1') return;
    const locked = el.closest('.cg-pref-row--locked');
    el.textContent = locked ? 'Session and consent cookies' : 'None in use on this site';
    el.dataset.nfyAdapted = '1';
  });

  const lockedDesc = root.querySelector('.cg-pref-row--locked .cg-pref-row-desc');
  if (lockedDesc && lockedDesc.dataset.nfyAdapted !== '1') {
    lockedDesc.textContent = 'Required to operate the website, including security, ' +
      'sign-in and remembering your privacy choices.';
    lockedDesc.dataset.nfyAdapted = '1';
  }
}

let observing = false;
function watchUi() {
  adaptUi();
  if (observing) return;
  const host = document.getElementById('cg-ui');
  if (!host || !host.shadowRoot) return;
  new MutationObserver(adaptUi).observe(host.shadowRoot, { childList: true, subtree: true });
  observing = true;
}

function whenBodyReady(fn) {
  if (document.body) fn();
  else document.addEventListener('DOMContentLoaded', fn, { once: true });
}

// ---------------------------------------------------------------------------
// Consent flow
// ---------------------------------------------------------------------------

function applyConsent(categories, broadcast) {
  updateConsentMode(categories);
  loadVendors(categories);

  if (broadcast) {
    logRecord(currentConsent);
    pushConsentEvent('nfy_consent_update', buildDataLayerPayload(categories));
    callbacks.forEach(cb => { try { cb({ categories, consent: currentConsent }); } catch (_) {} });
  } else {
    pushConsentEvent('nfy_consent_loaded', buildDataLayerPayload(categories));
  }
}

function commit(categories, source) {
  const resolved = { ...categories };
  if (gpcDetected) Object.assign(resolved, getGPCDefaults());
  currentConsent = saveConsent(resolved, source, { clientId: config.clientId, gpcDetected });
  applyConsent(resolved, true);
}

const handlers = {
  onAcceptAll: () => commit({
    functional: true, analytics: true, marketing: true,
    personalization: true, support: true, media: true,
  }, 'banner'),
  onRejectNonEssential: () => commit({ ...NO_CATEGORIES }, 'banner'),
  onSavePreferences:    (categories) => commit(categories, 'preference_center'),
};

function openPreferences() {
  whenBodyReady(() => {
    openPreferenceCenter({
      currentCategories: currentConsent ? currentConsent.categories : {},
      gpcDetected,
      onSave: handlers.onSavePreferences,
    });
    watchUi();
  });
}

function init() {
  if (!config.clientId) {
    console.warn('[Noticeify] data-client-id is missing on the embed script tag.');
  }

  setConsentModeDefaults();
  loadVendors(null);

  gpcDetected = isGPCEnabled();
  if (gpcDetected) pushConsentEvent('nfy_gpc_detected', {});

  const stored = loadConsent();
  if (stored) {
    currentConsent = stored;
    if (gpcDetected) {
      currentConsent = {
        ...stored,
        categories: { ...stored.categories, ...getGPCDefaults() },
      };
    }
    applyConsent(currentConsent.categories, false);
  } else {
    whenBodyReady(() => {
      showBanner({ gpcDetected, ...handlers });
      watchUi();
    });
  }

  window.addEventListener('pagehide', () => {
    if (currentConsent && !wasSent(currentConsent.consentId)) {
      send(buildPayload(currentConsent), true);
    }
  });

  const drainLater = () => setTimeout(drainQueue, 2000);
  if (document.readyState === 'complete') drainLater();
  else window.addEventListener('load', drainLater, { once: true });
}

window.Noticeify = {
  getConsent:      () => (currentConsent ? { ...currentConsent } : null),
  hasConsent:      (category) => category === 'essential' ||
    !!(currentConsent && currentConsent.categories[category] === true),
  updateConsent:   (categories) => commit(categories, 'api'),
  withdrawConsent: () => {
    clearConsent();
    logWithdrawal();
    currentConsent = null;
    updateConsentMode({ ...NO_CATEGORIES });
    callbacks.forEach(cb => { try { cb({ categories: null, consent: null }); } catch (_) {} });
  },
  openPreferences,
  onConsentChange: (cb) => { if (typeof cb === 'function') callbacks.push(cb); },
};

init();
