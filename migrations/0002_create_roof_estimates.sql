CREATE TABLE IF NOT EXISTS roof_estimate_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  settings_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT OR IGNORE INTO roof_estimate_settings (id, settings_json) VALUES (1, '{}');

CREATE TABLE IF NOT EXISTS roof_estimate_enquiries (
  id TEXT PRIMARY KEY NOT NULL,
  reference TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  consent INTEGER NOT NULL CHECK (consent = 1),
  roof_input_json TEXT NOT NULL,
  estimate_json TEXT NOT NULL,
  notification_status TEXT NOT NULL DEFAULT 'pending'
);

CREATE INDEX IF NOT EXISTS roof_estimate_enquiries_created_at_idx
  ON roof_estimate_enquiries (created_at DESC);
