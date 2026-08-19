// Deno Edge Function — invoked every 5 minutes by the pg_cron job created in
// supabase/migrations/016_push_subscriptions.sql. For each subscribed
// device, computes whether a Salah/Zikr/Quran reminder is due right now
// (mirroring src/lib/reminders.ts's priority — Salah > Zikr > Quran) and
// sends a real push notification if so.
//
// The window/priority logic below is intentionally a duplicate of
// src/lib/reminders.ts, not a shared import: this runs on Deno against
// server-synced tables, the client runs on the browser against local Dexie
// tables, and the two runtimes don't share a module resolution story. Keep
// the two in sync by hand if the trigger rules change.

import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3'
import { Coordinates, PrayerTimes, CalculationMethod } from 'npm:adhan@4.4.3'
// findPendingKeyDuaReminder lives in its own module, not inline here — this
// file calls Deno.serve(...) and asserts required env vars at load time, so
// that pure logic is split out to stay unit-testable without those side
// effects. See index.test.ts and its shared fixture with
// src/content/__tests__/adhkar-data.test.ts.
import { findPendingKeyDuaReminder } from './key-dua.ts'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY')!
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY')!
const VAPID_SUBJECT = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:notifications@sabeel.app'
const CRON_SHARED_SECRET = Deno.env.get('CRON_SHARED_SECRET')!

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

const FARD_ORDER = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const
type PrayerName = (typeof FARD_ORDER)[number]

const CALCULATION_METHOD_FNS: Record<string, () => unknown> = {
  MuslimWorldLeague: () => CalculationMethod.MuslimWorldLeague(),
  Egyptian: () => CalculationMethod.Egyptian(),
  Karachi: () => CalculationMethod.Karachi(),
  UmmAlQura: () => CalculationMethod.UmmAlQura(),
  Dubai: () => CalculationMethod.Dubai(),
  MoonsightingCommittee: () => CalculationMethod.MoonsightingCommittee(),
  NorthAmerica: () => CalculationMethod.NorthAmerica(),
  Kuwait: () => CalculationMethod.Kuwait(),
  Qatar: () => CalculationMethod.Qatar(),
  Singapore: () => CalculationMethod.Singapore(),
  Tehran: () => CalculationMethod.Tehran(),
  Turkey: () => CalculationMethod.Turkey(),
}

interface DayTimes {
  fajr: Date
  sunrise: Date
  dhuhr: Date
  asr: Date
  maghrib: Date
  isha: Date
}

function getPrayerTimes(now: Date, lat: number, lng: number, method: string): DayTimes {
  const coords = new Coordinates(lat, lng)
  const params = (CALCULATION_METHOD_FNS[method] ?? CALCULATION_METHOD_FNS.MuslimWorldLeague)()
  // deno-lint-ignore no-explicit-any
  const pt = new (PrayerTimes as any)(coords, now, params)
  return { fajr: pt.fajr, sunrise: pt.sunrise, dhuhr: pt.dhuhr, asr: pt.asr, maghrib: pt.maghrib, isha: pt.isha }
}

function localDateISO(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('sv-SE', { timeZone }).format(date)
  } catch {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'UTC' }).format(date)
  }
}

function currentPrayerWindow(now: Date, times: DayTimes): PrayerName | null {
  let current: PrayerName | null = null
  for (const name of FARD_ORDER) {
    if (times[name] <= now) current = name
    else break
  }
  return current
}

function currentZikrWindow(now: Date, times: DayTimes): 'morning' | 'evening' | null {
  if (now >= times.fajr && now < times.sunrise) return 'morning'
  if (now >= times.asr && now < times.maghrib) return 'evening'
  return null
}

interface Reminder {
  key: string // dedupe key stored in last_notified, e.g. "2026-08-19:salah:fajr"
  title: string
  body: string
  url: string
}

interface Subscription {
  id: string
  user_id: string
  endpoint: string
  p256dh: string
  auth_key: string
  latitude: number
  longitude: number
  calculation_method: string
  timezone: string
  last_notified: Record<string, boolean>
}

async function pickReminder(sub: Subscription, now: Date): Promise<Reminder | null> {
  const date = localDateISO(now, sub.timezone)
  const times = getPrayerTimes(now, sub.latitude, sub.longitude, sub.calculation_method)

  const salahWindow = currentPrayerWindow(now, times)
  if (salahWindow) {
    const key = `${date}:salah:${salahWindow}`
    if (!sub.last_notified[key]) {
      const { data: log } = await supabase
        .from('prayer_logs')
        .select('status')
        .eq('user_id', sub.user_id)
        .eq('date', date)
        .eq('prayer', salahWindow)
        .maybeSingle()
      if (log?.status !== 'prayed') {
        const label = salahWindow.charAt(0).toUpperCase() + salahWindow.slice(1)
        return { key, title: `${label} — has it been prayed yet?`, body: "Mark it once you've prayed, or check in on your streak.", url: '/app/prayer' }
      }
    }
  }

  const zikrCategory = currentZikrWindow(now, times)
  if (zikrCategory) {
    // Same dedup key regardless of whether a key dua ends up pending — only
    // the copy varies. A per-dua key would let this fire twice in one
    // window (once for the key dua, again for the category once the rest
    // is done) — see plans/feat-zikr-rich-supplications.md.
    const key = `${date}:zikr:${zikrCategory}`
    if (!sub.last_notified[key]) {
      const { data: session } = await supabase
        .from('adhkar_sessions')
        .select('completed, counts')
        .eq('user_id', sub.user_id)
        .eq('session_date', date)
        .eq('category', zikrCategory)
        .maybeSingle()
      if (!session?.completed) {
        const pendingKeyDua = findPendingKeyDuaReminder(zikrCategory, session?.counts ?? {})
        const label = zikrCategory === 'morning' ? 'Morning' : 'Evening'
        return {
          key,
          title: pendingKeyDua?.reminderTitle ?? `${label} adhkar — a few minutes of remembrance`,
          body: pendingKeyDua?.reminderBody ?? 'Tap to open your adhkar for this window.',
          url: '/app/adhkar',
        }
      }
    }
  }

  const quranKey = `${date}:quran`
  if (!sub.last_notified[quranKey]) {
    const { data: recitation } = await supabase
      .from('recitation_sessions')
      .select('engaged')
      .eq('user_id', sub.user_id)
      .eq('date', date)
      .maybeSingle()
    if (!recitation?.engaged) {
      return { key: quranKey, title: "You haven't opened the Qur'an today", body: 'Even a few ayat keeps the habit alive.', url: '/app/quran' }
    }
  }

  return null
}

Deno.serve(async (req: Request) => {
  const authHeader = req.headers.get('Authorization')
  if (authHeader !== `Bearer ${CRON_SHARED_SECRET}`) {
    return new Response('Unauthorized', { status: 401 })
  }

  const { data: subs, error } = await supabase.from('push_subscriptions').select('*')
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  }

  const now = new Date()
  let sent = 0
  let removed = 0

  for (const sub of (subs ?? []) as Subscription[]) {
    const reminder = await pickReminder(sub, now)
    if (!reminder) continue

    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth_key },
        },
        JSON.stringify({ title: reminder.title, body: reminder.body, url: reminder.url }),
      )
      sent++
      await supabase
        .from('push_subscriptions')
        .update({ last_notified: { ...sub.last_notified, [reminder.key]: true } })
        .eq('id', sub.id)
      // deno-lint-ignore no-explicit-any
    } catch (err: any) {
      const statusCode = err?.statusCode
      if (statusCode === 404 || statusCode === 410) {
        // Subscription expired or was revoked by the browser — clean it up.
        await supabase.from('push_subscriptions').delete().eq('id', sub.id)
        removed++
      } else {
        console.error(`push send failed for subscription ${sub.id}:`, err)
      }
    }
  }

  return new Response(JSON.stringify({ processed: subs?.length ?? 0, sent, removed }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
