-- 006_fix_insert_consent_event.sql
-- insert_consent_event_idempotent() from 003 declared `inserted BOOLEAN` and
-- then ran `GET DIAGNOSTICS inserted = ROW_COUNT; RETURN inserted > 0;`,
-- which fails on every call (operator does not exist: boolean > integer).
-- Same function, with the row count held in an INTEGER.

CREATE OR REPLACE FUNCTION insert_consent_event_idempotent(
  p_consent_id        TEXT,
  p_client_id         UUID,
  p_previous_id       TEXT,
  p_sdk_version       TEXT,
  p_consent_version   TEXT,
  p_consented_at      TIMESTAMPTZ,
  p_source            TEXT,
  p_cat_functional    BOOLEAN,
  p_cat_analytics     BOOLEAN,
  p_cat_marketing     BOOLEAN,
  p_cat_personalization BOOLEAN,
  p_cat_support       BOOLEAN,
  p_cat_media         BOOLEAN,
  p_gpc_detected      BOOLEAN,
  p_do_not_track      BOOLEAN,
  p_page_url          TEXT,
  p_referrer          TEXT,
  p_user_agent        TEXT,
  p_language          TEXT,
  p_viewport_width    SMALLINT,
  p_viewport_height   SMALLINT,
  p_ip_address_hash   TEXT,
  p_country_code      CHAR(2),
  p_region_code       TEXT
) RETURNS BOOLEAN AS $$  -- returns TRUE if inserted, FALSE if duplicate
DECLARE
  inserted INTEGER;
BEGIN
  INSERT INTO consent_events (
    consent_id, client_id, previous_consent_id,
    sdk_version, consent_version, consented_at, source,
    cat_functional, cat_analytics, cat_marketing,
    cat_personalization, cat_support, cat_media,
    gpc_detected, do_not_track,
    page_url, referrer, user_agent, language,
    viewport_width, viewport_height,
    ip_address_hash, country_code, region_code
  ) VALUES (
    p_consent_id, p_client_id, p_previous_id,
    p_sdk_version, p_consent_version, p_consented_at, p_source,
    p_cat_functional, p_cat_analytics, p_cat_marketing,
    p_cat_personalization, p_cat_support, p_cat_media,
    p_gpc_detected, p_do_not_track,
    p_page_url, p_referrer, p_user_agent, p_language,
    p_viewport_width, p_viewport_height,
    p_ip_address_hash, p_country_code, p_region_code
  )
  ON CONFLICT (consent_id) DO NOTHING;

  GET DIAGNOSTICS inserted = ROW_COUNT;
  RETURN inserted > 0;
END;
$$ LANGUAGE plpgsql;
