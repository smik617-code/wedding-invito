-- Production D1 migration for admin login credentials.
-- Apply once to wedding-invito-db. The Worker also creates this table on first request.
CREATE TABLE IF NOT EXISTS card_credentials (
  login TEXT PRIMARY KEY,
  card_id TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  iterations INTEGER NOT NULL,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0
);
