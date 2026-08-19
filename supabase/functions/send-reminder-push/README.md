# Deploying send-reminder-push

Deploy sequence for the current project (ref `zjzcijbvdyjugmaddmkj`). Run
these once, in order, from a machine authenticated to it:

1. **Link the project** (if not already):
   ```bash
   supabase link --project-ref zjzcijbvdyjugmaddmkj
   ```

2. **Apply the migration** (creates `push_subscriptions`, enables
   `pg_cron`/`pg_net`, schedules the 5-minute cron job):
   ```bash
   supabase db push
   ```

3. **Generate a random shared secret** the cron job will use to authenticate
   its calls to this function (anyone can otherwise POST this public URL):
   ```bash
   openssl rand -base64 32
   ```

4. **Set function secrets** — the same VAPID keys from `.env` at the repo
   root, plus the shared secret from step 3:
   ```bash
   supabase secrets set \
     VAPID_PUBLIC_KEY=<value of VITE_VAPID_PUBLIC_KEY in .env> \
     VAPID_PRIVATE_KEY=<value of VAPID_PRIVATE_KEY in .env> \
     VAPID_SUBJECT=mailto:<a real contactable address> \
     CRON_SHARED_SECRET=<value generated in step 3>
   ```

5. **Deploy the function:**
   ```bash
   supabase functions deploy send-reminder-push
   ```

6. **Store the same shared secret in Vault**, so the cron job (defined in
   the migration) can attach it as the `Authorization` header without the
   value ever appearing in git history. Run this once in the Supabase SQL
   editor (not as a committed migration):
   ```sql
   select vault.create_secret(
     '<same value as CRON_SHARED_SECRET from step 3>',
     'cron_push_shared_secret'
   );
   ```

7. **Verify the cron job is scheduled:**
   ```sql
   select * from cron.job where jobname = 'send-reminder-push';
   ```

At that point subscriptions created via the app's "Enable notifications"
setting will start receiving real push notifications within 5 minutes of
a Salah/Zikr/Quran window opening.

## Rotating the shared secret

Update it in three places together: the Edge Function secret (step 4), the
Vault secret (step 6, `vault.update_secret` or delete+recreate), and nowhere
else — the cron job always reads the current Vault value at call time.
