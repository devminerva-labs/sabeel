export const FARD_NAMES = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const

/**
 * On-time window: prayed within 2 hours of the prayer's start time.
 * The exact boundary is still an open product question (see Open Question #3
 * in plans/sabeel-four-pillar-redesign.md) — this is a reasonable v1 proxy,
 * not the final definition.
 */
export const ON_TIME_WINDOW_MS = 2 * 60 * 60 * 1000

/**
 * Grace-based streak: a day with all 5 fard marked "prayed" extends the
 * streak. Missing a day breaks it unless a grace token is available — one
 * automatic grace day per rolling 7-day window, so a single missed day
 * doesn't erase weeks of consistency.
 *
 * `isDayComplete` is injected so this stays a pure, easily testable function.
 */
export function computeStreak(
  todayISO: string,
  isDayComplete: (dateISO: string) => boolean,
  maxLookback = 365,
): number {
  let streak = 0
  let graceAvailable = true
  let daysSinceGraceReset = 0
  const cursor = new Date(todayISO + 'T00:00:00')

  for (let i = 0; i < maxLookback; i++) {
    const dateISO = cursor.toLocaleDateString('sv-SE')
    const complete = isDayComplete(dateISO)

    if (complete) {
      streak++
    } else if (graceAvailable) {
      graceAvailable = false
      // grace doesn't advance the streak count, but doesn't break it either
    } else {
      break
    }

    daysSinceGraceReset++
    if (daysSinceGraceReset >= 7) {
      graceAvailable = true
      daysSinceGraceReset = 0
    }

    cursor.setDate(cursor.getDate() - 1)
  }

  return streak
}

export interface PrayedEntry {
  date: string
  prayer: string
  prayedAt: string // ISO timestamp
}

/**
 * Fraction (0-1) of prayers logged with a timestamp that fell within the
 * on-time window. `getPrayerStart` returns that prayer's computed start
 * time for the given date, so this stays independent of the adhan library.
 */
export function computeOnTimeRate(
  entries: PrayedEntry[],
  getPrayerStart: (dateISO: string, prayer: string) => Date | null,
): number {
  if (entries.length === 0) return 0
  let onTime = 0
  for (const entry of entries) {
    const start = getPrayerStart(entry.date, entry.prayer)
    if (!start) continue
    const diff = new Date(entry.prayedAt).getTime() - start.getTime()
    if (diff >= 0 && diff <= ON_TIME_WINDOW_MS) onTime++
  }
  return onTime / entries.length
}
