CREATE TABLE IF NOT EXISTS quotations (
  id TEXT PRIMARY KEY NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  area TEXT NOT NULL,
  work_type TEXT NOT NULL,
  dimensions TEXT NOT NULL,
  material TEXT NOT NULL,
  needed_when TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS quotations_created_at_idx ON quotations (created_at DESC);
