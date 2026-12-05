import { getPrayerTimes, formatPrayerTime } from '@/lib/prayer-times'
import type { PrayerName, PrayerStatus } from '@/types'

const FARD_ORDER: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']

export type ReminderType = 'salah' | 'zikr' | 'quran'

export interface Reminder {
  id: string
  type: ReminderType
  title: string
  message: string
  ctaLabel: string
  ctaPath: string
}

function todayISO(d: Date): string {
  return d.toLocaleDateString('sv-SE')
}

/** The fard prayer whose window we're currently in: [this prayer's time, next prayer's time).
 *  null before Fajr (no window has opened yet today). */
export function currentPrayerWindow(now: Date): PrayerName | null {
  const times = getPrayerTimes(now)
  let current: PrayerName | null = null
  for (const name of FARD_ORDER) {
    if (times[name] <= now) current = name
    else break
  }
  return current
}

/** Per Phase 0a v1 scope: morning = Fajr→sunrise, evening = Asr→Maghrib only. */
export function currentZikrWindow(now: Date): 'morning' | 'evening' | null {
  const times = getPrayerTimes(now)
  if (now >= times.fajr && now < times.sunrise) return 'morning'
  if (now >= times.asr && now < times.maghrib) return 'evening'
  return null
}

export function computeSalahReminder(now: Date, status: PrayerStatus | null): Reminder | null {
  const window = currentPrayerWindow(now)
  if (!window || status === 'prayed') return null

  const label = window.charAt(0).toUpperCase() + window.slice(1)
  return {
    id: `salah:${todayISO(now)}:${window}`,
    type: 'salah',
    title: `${label} — has it been prayed yet?`,
    message: "Mark it once you've prayed, or check in on your streak.",
    ctaLabel: 'Open Salah',
    ctaPath: '/app/prayer',
  }
}

export function computeZikrReminder(
  now: Date,
  completed: boolean,
  pendingKeyDua: { reminderTitle: string; reminderBody: string } | null,
): Reminder | null {
  const category = currentZikrWindow(now)
  if (!category || completed) return null

  const times = getPrayerTimes(now)
  const closesAt = category === 'morning' ? times.sunrise : times.maghrib
  const label = category === 'morning' ? 'Morning' : 'Evening'
  // Dedup key stays category-scoped either way — only the copy varies by
  // whether a keyDua is still pending. A per-dua key here would let this
  // fire twice in one window (once for the key dua, again for the category
  // once the rest is done) — see plans/feat-zikr-rich-supplications.md.
  return {
    id: `zikr:${todayISO(now)}:${category}`,
    type: 'zikr',
    title: pendingKeyDua ? pendingKeyDua.reminderTitle : `${label} adhkar — a few minutes of remembrance`,
    message: pendingKeyDua ? pendingKeyDua.reminderBody : `This window is open until ${formatPrayerTime(closesAt)}.`,
    ctaLabel: 'Open Zikr',
    ctaPath: '/app/adhkar',
  }
}

export function computeQuranReminder(now: Date, engagedToday: boolean): Reminder | null {
  if (engagedToday) return null

  return {
    id: `quran:${todayISO(now)}`,
    type: 'quran',
    title: "You haven't opened the Qur'an today",
    message: 'Even a few ayat keeps the habit alive.',
    ctaLabel: 'Open Quran',
    ctaPath: '/app/quran',
  }
}

export interface ReminderInputs {
  salahStatus: PrayerStatus | null
  zikrCompleted: boolean
  // Resolved by the caller (from content + today's per-dua counts) — this
  // module stays content-agnostic on purpose, see useActiveReminder.ts.
  pendingKeyDua: { reminderTitle: string; reminderBody: string } | null
  quranEngaged: boolean
}

/** Highest-priority active reminder right now: Salah > Zikr > Quran — a missed
 *  prayer window is the most time-sensitive. Foreground-only, check-on-app-open
 *  per Phase 0a v1 scope; no background scheduling. */
export function pickActiveReminder(now: Date, inputs: ReminderInputs): Reminder | null {
  return (
    computeSalahReminder(now, inputs.salahStatus) ??
    computeZikrReminder(now, inputs.zikrCompleted, inputs.pendingKeyDua) ??
    computeQuranReminder(now, inputs.quranEngaged)
  )
}
