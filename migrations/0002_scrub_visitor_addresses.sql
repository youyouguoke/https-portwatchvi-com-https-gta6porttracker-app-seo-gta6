-- Compliance hardening (2026-11): rows written before the visitor-key fix
-- stored the request address itself in `visitor` beside contact messages and
-- events. Replace any raw address with a fixed placeholder so no address
-- remains in the store; from the same change worker.mjs writes a one-way hash
-- (visitorKey), which never matches this placeholder, so rate limiting is
-- unaffected.
UPDATE shipsite_contact_messages SET visitor = 'pre-hardening' WHERE visitor LIKE 'ip:%' OR visitor LIKE 'qa:%';
UPDATE shipsite_events SET visitor = 'pre-hardening' WHERE visitor LIKE 'ip:%' OR visitor LIKE 'qa:%';
