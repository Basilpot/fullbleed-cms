-- Login rate limiting. `key` is a hash of the caller's network, with or without the
-- email tried; `reset_at` is in Unix seconds.
CREATE TABLE IF NOT EXISTS login_attempts (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_attempts_reset_idx ON login_attempts(reset_at);
