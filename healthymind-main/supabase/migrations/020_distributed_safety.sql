-- PHASE 2.1 — DB-Level Idempotency Guarantees
-- Ensures unique transaction and event processing across the system.

ALTER TABLE audit_logs ADD CONSTRAINT unique_event_id UNIQUE (id);

-- Create a specialized table for Write-Ahead Logging (WAL)
CREATE TABLE IF NOT EXISTS event_wal (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  tenant_id UUID NOT NULL,
  user_id UUID NOT NULL,
  payload JSONB NOT NULL,
  status TEXT DEFAULT 'PENDING', -- PENDING, PROCESSED, FAILED
  created_at TIMESTAMPTZ DEFAULT now(),
  processed_at TIMESTAMPTZ,
  idempotency_key TEXT UNIQUE NOT NULL
);

-- Index for fast replay of pending events
CREATE INDEX idx_wal_pending ON event_wal(status) WHERE status = 'PENDING';

-- Ensure billing transactions are strictly idempotent
CREATE TABLE IF NOT EXISTS billing_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL,
  stripe_payment_id TEXT UNIQUE, -- Strict unique constraint for idempotency
  transaction_id TEXT UNIQUE, -- Application-level idempotency key
  status TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
