-- 005_site_discovate.sql
-- Registers discovate.ai as a Noticeify site for the embed banner
-- (embed tag: data-client-id="nfy_discovate_prod").

INSERT INTO clients (client_key, name, domain, additional_domains, privacy_policy_url)
SELECT 'nfy_discovate_prod', 'Discovate', 'discovate.ai', ARRAY['www.discovate.ai'],
       'https://discovate.ai/privacy'
WHERE NOT EXISTS (SELECT 1 FROM clients WHERE client_key = 'nfy_discovate_prod');
