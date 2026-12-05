-- ================================================================
-- Migration 017: Fix send-reminder-push cron job URL
-- ================================================================
-- 016 was authored against a different (inaccessible) Supabase project
-- and hardcoded that project's URL in the cron.schedule call. This app
-- was then relinked to a new project (zjzcijbvdyjugmaddmkj) — reschedule
-- the job pointing at the correct project's function URL.

SELECT cron.unschedule('send-reminder-push');

SELECT cron.schedule(
  'send-reminder-push',
  '*/5 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://zjzcijbvdyjugmaddmkj.supabase.co/functions/v1/send-reminder-push',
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
