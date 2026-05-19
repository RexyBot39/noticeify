/**
 * Noticeify — routes/scan-public.js
 *
 * GET /api/v1/scan/public?url=https://example.com
 *
 * Public (no auth required), real HTTP-based scanner.
 * Uses Server-Sent Events (SSE) to stream live progress to the browser,
 * then sends a final JSON result event.
 *
 * Vercel-compatible: uses only fetch() — no Playwright, no browser binary.
 * Detects:
 *   - All <script src> tags (3rd-party domains)
 *   - Inline script patterns (fbq, gtag, _tfa, ttq, klaviyo, etc.)
 *   - GTM container tag inventory (fetches container JSON directly)
 *   - <iframe> embeds
 *   - Meta pixels (og:pixel_id etc.)
 *   - Noticeify presence and consent gating
 *   - GCM default state
 */

import { Router } from 'express';

const router = Router();

// ---------------------------------------------------------------------------
// Vendor detection patterns
// ---------------------------------------------------------------------------

const VENDOR_PATTERNS = [
  // Script src domain patterns
  { id: 'meta-pixel',     name: 'Meta Pixel',          domain: 'connect.facebook.net',        category: 'marketing', risk: 'critical',
    domainPatterns: ['connect.facebook.net','facebook.net'],
    inlinePatterns: [/fbq\s*\(/,/Facebook\s*Pixel/i,/_fbq/] },
  { id: 'google-ads',     name: 'Google Ads',           domain: 'googleads.g.doubleclick.net', category: 'marketing', risk: 'critical',
    domainPatterns: ['googleads.g.doubleclick.net','doubleclick.net','googlesyndication.com'],
    inlinePatterns: [/gtag\s*\(\s*['"]event['"]\s*,\s*['"]conversion['"]/,/AW-\d+/] },
  { id: 'ga4',            name: 'Google Analytics 4',   domain: 'analytics.google.com',        category: 'analytics', risk: 'high',
    domainPatterns: ['analytics.google.com','google-analytics.com'],
    inlinePatterns: [/gtag\s*\(\s*['"]config['"]/,/G-[A-Z0-9]{8,}/,/UA-\d+-\d+/] },
  { id: 'gtm',            name: 'Google Tag Manager',   domain: 'googletagmanager.com',        category: 'essential', risk: null,
    domainPatterns: ['googletagmanager.com'],
    inlinePatterns: [/GTM-[A-Z0-9]+/,/googletagmanager\.com\/gtm\.js/] },
  { id: 'klaviyo',        name: 'Klaviyo',              domain: 'static.klaviyo.com',          category: 'marketing', risk: 'high',
    domainPatterns: ['static.klaviyo.com','a.klaviyo.com','klaviyo.com'],
    inlinePatterns: [/klaviyo/i,/_learnq/] },
  { id: 'tiktok',         name: 'TikTok Pixel',         domain: 'analytics.tiktok.com',        category: 'marketing', risk: 'high',
    domainPatterns: ['analytics.tiktok.com','ads.tiktok.com'],
    inlinePatterns: [/ttq\s*\./,/TiktokAnalyticsObject/,/tiktok.*pixel/i] },
  { id: 'microsoft-ads',  name: 'Microsoft Ads (UET)',  domain: 'bat.bing.com',                category: 'marketing', risk: 'high',
    domainPatterns: ['bat.bing.com','clarity.ms'],
    inlinePatterns: [/window\.uetq/,/UET\s*\(/,/bat\.bing/] },
  { id: 'pinterest',      name: 'Pinterest Tag',        domain: 'ct.pinterest.com',            category: 'marketing', risk: 'high',
    domainPatterns: ['ct.pinterest.com','pintrk.com'],
    inlinePatterns: [/pintrk\s*\(/,/pinterest.*tag/i] },
  { id: 'snapchat',       name: 'Snapchat Pixel',       domain: 'tr.snapchat.com',             category: 'marketing', risk: 'high',
    domainPatterns: ['tr.snapchat.com','sc-static.net'],
    inlinePatterns: [/snaptr\s*\(/,/Snapchat.*Pixel/i] },
  { id: 'hotjar',         name: 'Hotjar',               domain: 'static.hotjar.com',           category: 'analytics', risk: 'moderate',
    domainPatterns: ['static.hotjar.com','vars.hotjar.com','hotjar.com'],
    inlinePatterns: [/hj\s*\(/,/hotjar/i,/_hjSettings/] },
  { id: 'zendesk',        name: 'Zendesk Chat',         domain: 'static.zdassets.com',         category: 'support',   risk: 'moderate',
    domainPatterns: ['static.zdassets.com','zdassets.com','zendesk.com'],
    inlinePatterns: [/zE\s*\(/,/zendesk/i] },
  { id: 'intercom',       name: 'Intercom',             domain: 'widget.intercom.io',          category: 'support',   risk: 'moderate',
    domainPatterns: ['widget.intercom.io','js.intercomcdn.com','intercom.io'],
    inlinePatterns: [/Intercom\s*\(/,/intercomSettings/] },
  { id: 'hubspot',        name: 'HubSpot',              domain: 'js.hs-scripts.com',           category: 'marketing', risk: 'high',
    domainPatterns: ['js.hs-scripts.com','hs-scripts.com','hubspot.com','hubspot.net'],
    inlinePatterns: [/hsq\s*\.push/,/hubspot/i] },
  { id: 'heap',           name: 'Heap Analytics',       domain: 'cdn.heapanalytics.com',       category: 'analytics', risk: 'moderate',
    domainPatterns: ['cdn.heapanalytics.com','heapanalytics.com'],
    inlinePatterns: [/heap\s*\.load/,/heapanalytics/i] },
  { id: 'segment',        name: 'Segment',              domain: 'cdn.segment.com',             category: 'analytics', risk: 'moderate',
    domainPatterns: ['cdn.segment.com','segment.com','segment.io'],
    inlinePatterns: [/analytics\.identify/,/analytics\.track/,/segment/i] },
  { id: 'attentive',      name: 'Attentive',            domain: 'cdn.attn.tv',                 category: 'marketing', risk: 'high',
    domainPatterns: ['cdn.attn.tv','attn.tv'],
    inlinePatterns: [/attentive/i,/__attentive/] },
  { id: 'criteo',         name: 'Criteo',               domain: 'static.criteo.net',           category: 'marketing', risk: 'critical',
    domainPatterns: ['static.criteo.net','dis.criteo.com','criteo.net','criteo.com'],
    inlinePatterns: [/Criteo\s*\./,/criteo_q/] },
  { id: 'clarity',        name: 'Microsoft Clarity',    domain: 'clarity.ms',                  category: 'analytics', risk: 'moderate',
    domainPatterns: ['clarity.ms','www.clarity.ms'],
    inlinePatterns: [/clarity\s*\(\s*['"]set['"]/,/microsoft.*clarity/i] },
  { id: 'yotpo',          name: 'Yotpo',                domain: 'staticw2.yotpo.com',          category: 'analytics', risk: 'low',
    domainPatterns: ['staticw2.yotpo.com','yotpo.com'],
    inlinePatterns: [/yotpo/i] },
  { id: 'drip',           name: 'Drip',                 domain: 'tag.getdrip.com',             category: 'marketing', risk: 'high',
    domainPatterns: ['tag.getdrip.com','getdrip.com'],
    inlinePatterns: [/_dc\s*=\s*window\._dc/,/getdrip/i] },
];

// GTM tag type → vendor mapping
const GTM_TYPE_MAP = {
  'awct':         'google-ads',
  'flc':          'google-ads',
  'gaawc':        'ga4',
  'ua':           'ga4',
  'googtag':      'ga4',
  'sp':           'meta-pixel',
  'fbevents':     'meta-pixel',
  'tiktokPixel':  'tiktok',
  'klaviyo':      'klaviyo',
  'hsa':          'hotjar',
  'zopim':        'zendesk',
  'intercom':     'intercom',
  'hs':           'hubspot',
  'criteo':       'criteo',
  'attentive':    'attentive',
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function extractDomain(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}

function isThirdParty(scriptUrl, pageOrigin) {
  try {
    const s = new URL(scriptUrl);
    const p = new URL(pageOrigin);
    const sDomain = s.hostname.replace(/^www\./, '');
    const pDomain = p.hostname.replace(/^www\./, '');
    // Consider same root domain as first-party
    return !sDomain.endsWith(pDomain) && !pDomain.endsWith(sDomain);
  } catch { return false; }
}

function matchVendorByDomain(hostname) {
  const h = hostname.toLowerCase();
  return VENDOR_PATTERNS.find(v => v.domainPatterns.some(p => h === p || h.endsWith('.' + p)));
}

function matchVendorByInline(scriptContent) {
  const matches = [];
  for (const v of VENDOR_PATTERNS) {
    if (v.inlinePatterns && v.inlinePatterns.some(re => re.test(scriptContent))) {
      matches.push(v);
    }
  }
  return matches;
}

function extractGTMContainerId(html) {
  const matches = [];
  // Match standard GTM snippet: GTM-XXXXX
  const re = /GTM-[A-Z0-9]{4,8}/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (!matches.includes(m[0])) matches.push(m[0]);
  }
  return matches;
}

function extractScriptSrcs(html) {
  const srcs = [];
  const re = /<script[^>]+src\s*=\s*["']([^"']+)["'][^>]*>/gi;
  let m;
  while ((m = re.exec(html)) !== null) srcs.push(m[1]);
  return srcs;
}

function extractInlineScripts(html) {
  const scripts = [];
  const re = /<script(?![^>]+src)[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) scripts.push(m[1]);
  return scripts;
}

function extractIframes(html, pageUrl) {
  const iframes = [];
  const re = /<iframe[^>]+src\s*=\s*["']([^"']+)["'][^>]*>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      const src = new URL(m[1], pageUrl).href;
      if (isThirdParty(src, pageUrl)) iframes.push(src);
    } catch {}
  }
  return iframes;
}

function checkNoticeifyPresence(html) {
  return {
    scriptTagPresent:   /noticeify\.pages\.dev.*consent-loader/i.test(html) ||
                         /noticeify.*consent-loader\.js/i.test(html),
    gcmDefaultPresent:  /gtag\s*\(\s*['"]consent['"]\s*,\s*['"]default['"]/i.test(html),
    gcmBeforeGtm:       checkGcmBeforeGtm(html),
  };
}

function checkGcmBeforeGtm(html) {
  const gcmIdx = html.search(/gtag\s*\(\s*['"]consent['"]\s*,\s*['"]default['"]/i);
  const gtmIdx = html.search(/googletagmanager\.com\/gtm\.js/i);
  if (gcmIdx === -1 || gtmIdx === -1) return false;
  return gcmIdx < gtmIdx;
}

// ---------------------------------------------------------------------------
// Fetch page with realistic headers (same as scanner bypass config)
// ---------------------------------------------------------------------------

async function fetchPage(url, timeout = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept':                    'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language':           'en-US,en;q=0.9',
        'Accept-Encoding':           'gzip, deflate, br',
        'Cache-Control':             'no-cache',
        'Pragma':                    'no-cache',
        'Sec-CH-UA':                 '"Chromium";v="124", "Google Chrome";v="124"',
        'Sec-CH-UA-Mobile':          '?0',
        'Sec-CH-UA-Platform':        '"macOS"',
        'Sec-Fetch-Dest':            'document',
        'Sec-Fetch-Mode':            'navigate',
        'Sec-Fetch-Site':            'none',
        'Sec-Fetch-User':            '?1',
        'Upgrade-Insecure-Requests': '1',
      },
      redirect: 'follow',
    });
    // Accept any response — even 4xx pages may contain inline scripts.
    const html = await res.text();
    const status = res.status;
    const isChallenge = status === 403 || status === 503 ||
      html.includes('cf-browser-verification') ||
      html.includes('Checking your browser') ||
      html.length < 500;
    return { html, finalUrl: res.url, ok: true, status, isChallenge };
  } catch (err) {
    return { html: '', finalUrl: url, ok: false, error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// Fetch GTM container JSON to get exact tag inventory
// ---------------------------------------------------------------------------

async function fetchGTMContainer(containerId) {
  const url = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NoticeifyScanner/2.0)' },
      signal: AbortSignal.timeout(6000),
    });
    const text = await res.text();
    // GTM JS contains the container config as a JSON blob
    const match = text.match(/var data\s*=\s*(\{[\s\S]*?\});\s*\n/);
    if (!match) return { tags: [], raw: text.slice(0, 500) };

    try {
      const data = JSON.parse(match[1]);
      const tags  = [];
      // Walk the tag tree
      const tagList = data?.resource?.macros || [];
      const tagConfig = data?.resource?.tags || [];
      for (const tag of tagConfig) {
        const type    = tag?.function || '';
        const vendorId = GTM_TYPE_MAP[type];
        tags.push({
          tagName:     tag?.['display-name'] || type,
          tagType:     type,
          vendorId,
          vendor:      vendorId ? VENDOR_PATTERNS.find(v => v.id === vendorId) : null,
          firingRules: tag?.firingTriggerId || [],
        });
      }
      return { tags, containerId };
    } catch {
      return { tags: [], containerId, parseError: true };
    }
  } catch {
    return { tags: [], containerId, fetchError: true };
  }
}

// ---------------------------------------------------------------------------
// Analyse a single URL
// ---------------------------------------------------------------------------

async function analyseUrl(url, domain) {
  const { html, finalUrl, ok, error, isChallenge, status } = await fetchPage(url);
  if (!ok) return { url, error, vendors: [], gtmIds: [], failed: true };
  // Still scan challenge pages — they may have inline scripts before the challenge fires
  if (isChallenge) {
    // Even challenge/bot-block pages sometimes contain GTM IDs in the error HTML
    const gtmFromBlock = html ? extractGTMContainerId(html) : [];
    return { url: finalUrl, vendors: [], gtmIds: gtmFromBlock, isChallenge: true, status };
  }

  const vendors   = new Map(); // vendorId → vendor info
  const gtmIds    = extractGTMContainerId(html);
  const scriptSrcs = extractScriptSrcs(html);
  const inlineScripts = extractInlineScripts(html);
  const iframes   = extractIframes(html, finalUrl);

  // Match external scripts
  for (const src of scriptSrcs) {
    try {
      const hostname = new URL(src, finalUrl).hostname;
      if (!isThirdParty(new URL(src, finalUrl).href, finalUrl)) continue;
      const vendor = matchVendorByDomain(hostname);
      if (vendor && !vendors.has(vendor.id)) {
        vendors.set(vendor.id, { ...vendor, detectedVia: 'script_src', scriptUrl: src });
      }
    } catch {}
  }

  // Match inline script patterns
  for (const script of inlineScripts) {
    for (const vendor of matchVendorByInline(script)) {
      if (!vendors.has(vendor.id)) {
        vendors.set(vendor.id, { ...vendor, detectedVia: 'inline_script' });
      }
    }
  }

  // Match iframes
  for (const src of iframes) {
    try {
      const hostname = new URL(src).hostname;
      const vendor = matchVendorByDomain(hostname);
      if (vendor && !vendors.has(vendor.id)) {
        vendors.set(vendor.id, { ...vendor, detectedVia: 'iframe', iframeSrc: src });
      }
    } catch {}
  }

  const noticeify = checkNoticeifyPresence(html);

  return {
    url:      finalUrl,
    vendors:  Array.from(vendors.values()),
    gtmIds,
    noticeify,
    scriptCount: scriptSrcs.length,
    iframeCount: iframes.length,
  };
}

// ---------------------------------------------------------------------------
// Aggregate across pages + GTM analysis
// ---------------------------------------------------------------------------

function aggregateFindings(pageResults, gtmResults, domain) {
  const allVendors = new Map();
  const gtmVendors = new Set();
  let noticeifyPresent = false;
  let gcmConfigured    = false;
  let gcmBeforeGtm     = false;
  const gtmContainers  = [];

  // Collect from pages
  for (const page of pageResults) {
    if (page.noticeify?.scriptTagPresent) noticeifyPresent = true;
    if (page.noticeify?.gcmDefaultPresent) gcmConfigured = true;
    if (page.noticeify?.gcmBeforeGtm) gcmBeforeGtm = true;
    for (const v of page.vendors) {
      if (!allVendors.has(v.id)) {
        allVendors.set(v.id, { ...v, pages: [page.url] });
      } else {
        allVendors.get(v.id).pages.push(page.url);
      }
    }
  }

  // Collect from GTM container analysis
  for (const gtm of gtmResults) {
    if (gtm.tags?.length) {
      gtmContainers.push(gtm.containerId);
      for (const tag of gtm.tags) {
        if (tag.vendor) {
          gtmVendors.add(tag.vendorId);
          if (!allVendors.has(tag.vendorId)) {
            allVendors.set(tag.vendorId, {
              ...tag.vendor,
              detectedVia: `gtm_tag:${tag.tagName}`,
              pages: [],
            });
          } else {
            allVendors.get(tag.vendorId).detectedVia += `, gtm_tag:${tag.tagName}`;
          }
        }
      }
    }
  }

  // Build findings — a vendor fires before consent if:
  // 1. It is not essential, AND
  // 2. Noticeify is not present OR the vendor is in GTM without GCM properly configured
  const findings = [];
  for (const [id, vendor] of allVendors) {
    if (vendor.category === 'essential') continue;
    const inGTM = gtmVendors.has(id);

    // Determine if pre-consent:
    // - If Noticeify not installed → everything fires pre-consent
    // - If Noticeify installed but GCM not configured → Google tags fire pre-consent
    // - If GTM present but no GCM default → tags fire before consent
    const firesBeforeConsent = !noticeifyPresent ||
      (inGTM && !gcmConfigured) ||
      (inGTM && !gcmBeforeGtm) ||
      (!inGTM && !noticeifyPresent);

    findings.push({
      vendorId:           id,
      vendorName:         vendor.name,
      category:           vendor.category,
      risk:               vendor.risk,
      detectedVia:        vendor.detectedVia,
      firesBeforeConsent,
      inGTM,
      pagesDetectedOn:    vendor.pages.slice(0, 5), // cap for readability
    });
  }

  // Sort: critical first, then high, then others
  const riskOrder = { critical:0, high:1, moderate:2, low:3 };
  findings.sort((a, b) => {
    if (a.firesBeforeConsent !== b.firesBeforeConsent) return a.firesBeforeConsent ? -1 : 1;
    return (riskOrder[a.risk] ?? 9) - (riskOrder[b.risk] ?? 9);
  });

  return {
    domain,
    noticeifyInstalled:  noticeifyPresent,
    gcmConfigured,
    gcmBeforeGtm,
    gtmContainers,
    totalVendors:        allVendors.size,
    preConsentCount:     findings.filter(f => f.firesBeforeConsent).length,
    findings,
  };
}

// ---------------------------------------------------------------------------
// SSE helper
// ---------------------------------------------------------------------------

function sendSSE(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

// ---------------------------------------------------------------------------
// Public scan endpoint — GET /api/v1/scan/public?url=...
// Uses SSE for live progress streaming
// ---------------------------------------------------------------------------

// Handle CORS preflight for EventSource
router.options('/public', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin',  '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Cache-Control');
  res.sendStatus(204);
});

router.get('/public', async (req, res) => {
  const rawUrl = (req.query.url || '').trim();
  if (!rawUrl) {
    return res.status(400).json({ error: 'url_required', message: 'Pass ?url=https://yoursite.com' });
  }

  let targetUrl;
  try {
    targetUrl = new URL(rawUrl.startsWith('http') ? rawUrl : 'https://' + rawUrl).href;
  } catch {
    return res.status(400).json({ error: 'invalid_url' });
  }

  const domain = extractDomain(targetUrl);

  // Set up SSE
  res.setHeader('Content-Type',  'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection',    'keep-alive');
  res.setHeader('X-Accel-Buffering',           'no'); // disable Nginx buffering
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');
  res.flushHeaders();

  const progress = (msg) => sendSSE(res, 'progress', { message: msg });

  try {
    progress(`Connecting to ${domain}…`);

    // Step 1: Fetch homepage
    progress('Loading homepage with realistic browser headers…');
    const homeResult = await analyseUrl(targetUrl, domain);

    if (homeResult.failed) {
      sendSSE(res, 'error', { message: `Could not reach ${domain}: ${homeResult.error}` });
      return res.end();
    }

    if (homeResult.isChallenge) {
      // Try robots.txt and sitemap.xml — usually exempt from bot protection
      for (const altPath of ['/robots.txt', '/sitemap.xml', '/sitemap_index.xml']) {
        try {
          const altUrl = new URL(altPath, targetUrl).href;
          const alt = await fetchPage(altUrl, 8000);
          if (alt.ok && !alt.isChallenge) {
            extractGTMContainerId(alt.html).forEach(id => homeResult.gtmIds.push(id));
          }
        } catch {}
      }
    }
    if (homeResult.isChallenge) {
      progress(`⚠ ${domain} returned a bot-protection page (status ${homeResult.status}) — results may be incomplete`);
    } else {
      progress(`Homepage loaded — found ${homeResult.vendors.length} third-party domains`);
    }

    // Step 2: Scan homepage + 2 highest-signal e-commerce pages only
    // (keep total under Vercel's function timeout)
    const KEY_PATHS = ['/cart', '/checkout'];
    const urlsToScan = [targetUrl];

    for (const path of KEY_PATHS) {
      try {
        const candidate = new URL(path, targetUrl).href;
        urlsToScan.push(candidate);
      } catch {}
    }

    progress(`Scanning ${urlsToScan.length} key pages (homepage, cart, checkout)…`);

    // Step 3: Scan each URL
    const pageResults = [homeResult];
    for (let i = 1; i < urlsToScan.length; i++) {
      const url = urlsToScan[i];
      progress(`[${i + 1}/${urlsToScan.length}] Checking ${new URL(url).pathname}…`);
      const result = await analyseUrl(url, domain);
      pageResults.push(result); // always push — even failed pages for debugging
    }

    const pageCount = pageResults.filter(r => !r.failed && !r.isChallenge).length;
    const allGtmIds = [...new Set(pageResults.flatMap(r => r.gtmIds || []))];
    progress(`Crawled ${pageCount} pages — found ${allGtmIds.length > 0 ? allGtmIds.join(', ') : 'no'} GTM container(s)`);

    // Step 4: Fetch GTM container inventory
    const gtmResults = [];
    for (const containerId of allGtmIds) {
      progress(`Fetching GTM container ${containerId} tag inventory…`);
      const gtm = await fetchGTMContainer(containerId);
      gtmResults.push(gtm);
      if (gtm.tags?.length) {
        progress(`${containerId}: found ${gtm.tags.length} tags — ${gtm.tags.map(t => t.tagName).slice(0, 4).join(', ')}${gtm.tags.length > 4 ? '…' : ''}`);
      }
    }

    // Step 5: Check for Noticeify / GCM
    const noticeifyOn = pageResults.some(r => r.noticeify?.scriptTagPresent);
    const gcmOn = pageResults.some(r => r.noticeify?.gcmDefaultPresent);
    if (noticeifyOn) {
      progress('✓ Noticeify consent loader detected on this site');
    } else {
      progress('⚠ Noticeify not detected — analysing pre-consent exposure…');
    }

    // Step 6: Aggregate and classify
    progress('Classifying vendors and computing pre-consent exposure…');
    const summary = aggregateFindings(pageResults, gtmResults, domain);

    progress(`Analysis complete — ${summary.preConsentCount} pre-consent issue${summary.preConsentCount !== 1 ? 's' : ''} found across ${summary.totalVendors} vendors`);

    // Send final result
    sendSSE(res, 'result', {
      domain,
      targetUrl,
      pagesScanned:        pageCount,
      gtmContainers:       allGtmIds,
      noticeifyInstalled:  summary.noticeifyInstalled,
      gcmConfigured:       summary.gcmConfigured,
      totalVendors:        summary.totalVendors,
      preConsentCount:     summary.preConsentCount,
      findings:            summary.findings,
    });

  } catch (err) {
    console.error('[PublicScan] Error:', err.message);
    sendSSE(res, 'error', { message: 'Scan failed: ' + err.message });
  } finally {
    res.end();
  }
});

export default router;

// ---------------------------------------------------------------------------
// POST /api/v1/scan/analyze
// Accepts raw HTML from the browser (which can bypass Cloudflare) and runs
// the full vendor analysis on it server-side.
// Body: { url: string, html: string }
// ---------------------------------------------------------------------------

router.post('/analyze', async (req, res) => {
  const { url: rawUrl, html, domain: clientDomain } = req.body || {};

  if (!html || !rawUrl) {
    return res.status(400).json({ error: 'url and html required' });
  }

  let targetUrl;
  try {
    targetUrl = new URL(rawUrl.startsWith('http') ? rawUrl : 'https://' + rawUrl).href;
  } catch {
    return res.status(400).json({ error: 'invalid_url' });
  }

  const domain = clientDomain || extractDomain(targetUrl);

  try {
    const vendors   = new Map();
    const gtmIds    = extractGTMContainerId(html);
    const scriptSrcs = extractScriptSrcs(html);
    const inlineScripts = extractInlineScripts(html);
    const iframes   = extractIframes(html, targetUrl);

    for (const src of scriptSrcs) {
      try {
        const hostname = new URL(src, targetUrl).hostname;
        if (!isThirdParty(new URL(src, targetUrl).href, targetUrl)) continue;
        const vendor = matchVendorByDomain(hostname);
        if (vendor && !vendors.has(vendor.id)) {
          vendors.set(vendor.id, { ...vendor, detectedVia: 'script_src', scriptUrl: src, pages: [targetUrl] });
        }
      } catch {}
    }

    for (const script of inlineScripts) {
      for (const vendor of matchVendorByInline(script)) {
        if (!vendors.has(vendor.id)) {
          vendors.set(vendor.id, { ...vendor, detectedVia: 'inline_script', pages: [targetUrl] });
        }
      }
    }

    for (const src of iframes) {
      try {
        const hostname = new URL(src).hostname;
        const vendor = matchVendorByDomain(hostname);
        if (vendor && !vendors.has(vendor.id)) {
          vendors.set(vendor.id, { ...vendor, detectedVia: 'iframe', pages: [targetUrl] });
        }
      } catch {}
    }

    const noticeify = checkNoticeifyPresence(html);

    // Fetch GTM containers found in the HTML
    const gtmResults = [];
    for (const containerId of gtmIds) {
      const gtm = await fetchGTMContainer(containerId);
      gtmResults.push(gtm);
      if (gtm.tags?.length) {
        for (const tag of gtm.tags) {
          if (tag.vendor && !vendors.has(tag.vendorId)) {
            vendors.set(tag.vendorId, {
              ...tag.vendor,
              detectedVia: `gtm_tag:${tag.tagName}`,
              pages: [],
            });
          }
        }
      }
    }

    const pageResult = { url: targetUrl, vendors: Array.from(vendors.values()), gtmIds, noticeify };
    const summary = aggregateFindings([pageResult], gtmResults, domain);

    res.json({
      domain,
      targetUrl,
      pagesScanned:       1,
      gtmContainers:      gtmIds,
      noticeifyInstalled: summary.noticeifyInstalled,
      gcmConfigured:      summary.gcmConfigured,
      totalVendors:       summary.totalVendors,
      preConsentCount:    summary.preConsentCount,
      findings:           summary.findings,
    });
  } catch (err) {
    console.error('[AnalyzeHTML] Error:', err.message);
    res.status(500).json({ error: 'analyze_failed', message: err.message });
  }
});
