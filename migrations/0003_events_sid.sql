-- The events route stores the visit id the page sends (sid) beside each anonymous count.
ALTER TABLE shipsite_events ADD COLUMN sid TEXT NOT NULL DEFAULT '';
