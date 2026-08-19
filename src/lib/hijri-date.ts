/**
 * Gregorian → Hijri conversion using the tabular (civil/"Kuwaiti") Islamic
 * calendar algorithm — a well-established arithmetic approximation, not
 * moon-sighting-based. It can be off by ~1 day from the officially
 * announced date in any given locality. No external dependency: adding one
 * (e.g. a hijri-converter package) needs sign-off first per project rules.
 */

const HIJRI_MONTH_NAMES = [
  'Muharram',
  "Safar",
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Awwal',
  'Jumada al-Thani',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhul Qa'dah",
  'Dhul Hijjah',
]

function gregorianToJd(y: number, m: number, d: number): number {
  // Fliegel & Van Flandern (1968). Verified against the J2000.0 epoch
  // (2000-01-01 -> JDN 2451545) and the globally-announced Ramadan 1446
  // start date (2025-03-01) — both require the -32077 constant, not the
  // -32075 sometimes quoted; that variant was off by 2 days in testing.
  return (
    Math.floor((1461 * (y + 4800 + Math.floor((m - 14) / 12))) / 4) +
    Math.floor((367 * (m - 2 - 12 * Math.floor((m - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((y + 4900 + Math.floor((m - 14) / 12)) / 100)) / 4) +
    d -
    32077
  )
}

export interface HijriDate {
  year: number
  month: number // 1-12
  day: number
  monthName: string
}

export function toHijri(date: Date): HijriDate {
  const jd = gregorianToJd(date.getFullYear(), date.getMonth() + 1, date.getDate())

  const islamicEpoch = 1948440
  let l = jd - islamicEpoch + 10632
  const n = Math.floor((l - 1) / 10631)
  l = l - 10631 * n + 354
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238)
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29
  const month = Math.floor((24 * l) / 709)
  const day = l - Math.floor((709 * month) / 24)
  const year = 30 * n + j - 30

  return { year, month, day, monthName: HIJRI_MONTH_NAMES[month - 1] ?? '' }
}

export function formatHijriDate(date: Date): string {
  const h = toHijri(date)
  return `${h.day} ${h.monthName} ${h.year}`
}
