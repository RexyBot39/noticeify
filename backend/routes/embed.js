/**
 * Noticeify — routes/embed.js
 *
 * Endpoints for the single-file embed banner (embed/noticeify-embed.js).
 * Separate from routes/consent.js so the existing API-key flow is unchanged.
 *
 * GET  /api/v1/embed/noticeify.js
 *   Serves the built banner script (backend/public/noticeify.js).
 *
 * POST /api/v1/embed/consent
 *   Receives consent events from the embed banner. No API key: the browser
 *   script is public, so the request is tied to a site by its client key
 *   (data-client-id) and must come from one of that site's domains
 *   (clients.domain / clients.additional_domains), checked via Origin.
 */

import fs       from 'node:fs';
import path     from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router }        from 'express';
import { query, withTransaction } from '../db/pool.js';
import { validatePayload, hashIp, geoLookup } from '../services/consent-utils.js';

const router = Router();

const SCRIPT_PATH = path.join(
  path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'noticeify.js'
);

// ---------------------------------------------------------------------------
// GET /noticeify.js
// ---------------------------------------------------------------------------

router.get('/noticeify.js', (req, res) => {
  fs.readFile(SCRIPT_PATH, (err, buf) => {
    if (err) {
      console.error('[embed] Script not found at %s', SCRIPT_PATH);
      return res.status(404).type('text/plain').send('// noticeify.js not built');
    }
    res.set({
      'Content-Type':                 'application/javascript; charset=utf-8',
      'Cache-Control':                'public, max-age=300',
      // Helmet defaults to same-origin; the script is loaded by other sites.
      'Cross-Origin-Resource-Policy': 'cross-origin',
    });
    res.send(buf);
  });
});

// ---------------------------------------------------------------------------
// POST /consent
// ---------------------------------------------------------------------------

/**
 * True when `host` is one of the client's domains or a subdomain of one.
 * @param {string}   host
 * @param {string[]} domains
 */
function hostAllowed(host, domains) {
  const h = host.toLowerCase();
  return domains.some((d) => {
    const dom = String(d || '').toLowerCase().replace(/^www\./, '');
    return dom && (h === dom || h.endsWith('.' + dom));
  });
}

router.post('/consent', async (req, res) => {
  // sendBeacon posts text/plain so it skips the CORS preflight.
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { body = null; }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'invalid_json' });
  }

  const { valid, errors, data } = validatePayload(body);
  if (!valid) {
    return res.status(400).json({ error: 'validation_error', details: errors });
  }

  const origin = req.headers['origin'] || req.headers['referer'] || '';
  let originHost;
  try {
    originHost = new URL(origin).hostname;
  } catch (_) {
    return res.status(403).json({ error: 'origin_required' });
  }

  let clientUuid;
  try {
    const result = await query(
      `SELECT id, domain, additional_domains
         FROM clients
        WHERE client_key = $1 AND deleted_at IS NULL`,
      [data.clientId]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'client_not_found' });
    }
    const row = result.rows[0];
    if (!hostAllowed(originHost, [row.domain, ...(row.additional_domains || [])])) {
      console.warn('[embed] Origin mismatch: client=%s origin=%s', data.clientId, originHost);
      return res.status(403).json({ error: 'origin_not_allowed' });
    }
    clientUuid = row.id;
  } catch (err) {
    console.error('[embed] Client lookup failed:', err.message);
    return res.status(500).json({ error: 'internal_error' });
  }

  const rawIp = req.ip ||
    (process.env.TRUST_PROXY ? req.headers['x-forwarded-for']?.split(',')[0]?.trim() : null);
  const ipHash = hashIp(rawIp);
  const { countryCode, regionCode } = await geoLookup(rawIp);
  const cats = data.categories || {};

  try {
    await withTransaction(async (client) => {
      // Row-level security context for this transaction. (db/pool.js
      // setClientContext uses `SET LOCAL ... = $1`, which Postgres rejects.)
      await client.query(
        "SELECT set_config('app.current_client_id', $1, true)", [clientUuid]
      );
      await client.query(
        `SELECT insert_consent_event_idempotent(
          $1,$2,$3,$4,$5,$6,$7,
          $8,$9,$10,$11,$12,$13,
          $14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24
        )`,
        [
          data.consentId,
          clientUuid,
          data.previousId,
          data.sdkVersion,
          data.consentVersion,
          data.consentedAt,
          data.source,
          cats.functional      ?? null,
          cats.analytics       ?? null,
          cats.marketing       ?? null,
          cats.personalization ?? null,
          cats.support         ?? null,
          cats.media           ?? null,
          data.gpcDetected,
          data.doNotTrack,
          data.pageUrl,
          data.referrer,
          data.userAgent,
          data.language,
          data.viewportWidth,
          data.viewportHeight,
          ipHash,
          countryCode,
          regionCode,
        ]
      );
    });
    return res.status(204).send();
  } catch (err) {
    console.error('[embed] DB error:', err.message);
    return res.status(500).json({ error: 'internal_error' });
  }
});

export { hostAllowed };
export default router;
