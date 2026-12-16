-- One row per page view or tagged event. No IP addresses and no cookies.
-- vid is a daily-rotating hash of (secret salt, day, IP, user agent): it groups
-- one visitor's pages within a day and cannot be linked across days.
CREATE TABLE IF NOT EXISTS events (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  ts      INTEGER NOT NULL,          -- unix ms
  day     TEXT    NOT NULL,          -- YYYY-MM-DD (UTC)
  vid     TEXT    NOT NULL,
  path    TEXT    NOT NULL,
  ev      TEXT    NOT NULL,          -- view | click | moe | moe_typed | expert | demo | depth | time
  label   TEXT,
  country TEXT,
  org     TEXT,                      -- network name from Cloudflare (campus, company or ISP)
  ref     TEXT,                      -- referrer host, only on views
  device  TEXT
);
CREATE INDEX IF NOT EXISTS ev_day ON events(day);
CREATE INDEX IF NOT EXISTS ev_vid ON events(vid, ts);
