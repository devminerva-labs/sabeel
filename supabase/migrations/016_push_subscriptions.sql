-- ================================================================
-- Migration 016: Web Push subscriptions + scheduled sender
-- ================================================================
-- Push requires an account (see plans/sabeel-four-pillar-redesign.md
-- Phase 0a v2) — the sender needs prayer_logs/adhkar_sessions/
-- recitation_sessions to know what's already been done, and those only
-- exist for signed-in, synced users. Coordinates are stored here ONLY for
-- users who explicitly opt in via "Enable notifications" — this is a
-- deliberate exception to the app's local-only location default, needed
-- because server-triggered push can't read the client's localStorage.

-- 1. One row per subscribed device (a user may have several: phone + laptop)
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id                  UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id             UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint            TEXT NOT NULL UNIQUE,
  p256dh              TEXT NOT NULL,
  auth_key            TEXT NOT NULL,
  latitude            DOUBLE PRECISION NOT NULL,
  longitude           DOUBLE PRECISION NOT NULL,
  calculation_method  TEXT NOT NULL DEFAULT 'MuslimWorldLeague',
  timezone            TEXT NOT NULL,
  -- Per-window dedupe so a 5-minute cron tick doesn't repeat the same
  -- notification: {"2026-08-19:salah:fajr": true, "2026-08-19:zikr:morning": true}
  last_notified       JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Client (anon/authenticated role) may only manage its own subscriptions.
-- The sender Edge Function uses the service-role key, which bypasses RLS
-- entirely, so no separate cross-user policy is needed here.
CREATE POLICY "own_push_subscriptions" ON push_subscriptions
  FOR ALL USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user ON push_subscriptions(user_id);

-- 2. Scheduled sender: pg_cron calls the send-reminder-push Edge Function
--    every 5 minutes via pg_net. Both extensions are on Supabase's allowed
--    list and enable cleanly via SQL (no dashboard step needed).
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- ----------------------------------------------------------------
-- MANUAL ONE-TIME STEP (do this once, in the SQL editor, NOT as a
-- committed migration — it holds a real secret):
--
--   select vault.create_secret(
--     '<paste the same random string you deploy as CRON_SHARED_SECRET
--       on the send-reminder-push Edge Function>',
--     'cron_push_shared_secret'
--   );
--
-- The cron job below reads that secret out of Vault at call time so the
-- value never appears in git history. See
-- supabase/functions/send-reminder-push/README.md for the full deploy
-- sequence (this migration + the function + this secret + the schedule
-- below all have to happen together).
-- ----------------------------------------------------------------

SELECT cron.schedule(
  'send-reminder-push',
  '*/5 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://oqexckjmgairkgppvuzl.supabase.co/functions/v1/send-reminder-push',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        SELECT decrypted_secret FROM vault.decrypted_secrets
        WHERE name = 'cron_push_shared_secret'
      )
    ),
    body := '{}'::jsonb
  );
  $$
);
