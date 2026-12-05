import type { RamadanYear } from '@/types'

interface RamadanSeason {
  start: string
  end: string
  days: 29 | 30
}

// Hardcoded — avoids controversy and temporal drift issues.
// Add new years before each Ramadan.
export const RAMADAN_SEASONS: Record<number, RamadanSeason> = {
  2026: { start: '2026-02-18', end: '2026-03-19', days: 30 },
  2027: { start: '2027-02-07', end: '2027-03-08', days: 30 },
}

export function getCurrentRamadanYear(): RamadanYear | null {
  // Use sv-SE locale for local-time YYYY-MM-DD to match getRamadanDayNumber's local-time logic.
  const today = new Date().toLocaleDateString('sv-SE')
  for (const [year, season] of Object.entries(RAMADAN_SEASONS)) {
    if (today >= season.start && today <= season.end) {
      return Number(year) as RamadanYear
    }
  }
  return null
}

export function getRamadanSeason(year: RamadanYear): RamadanSeason | undefined {
  return RAMADAN_SEASONS[year]
}

export function getRamadanDayNumber(year: RamadanYear): number | null {
  const season = RAMADAN_SEASONS[year]
  if (!season) return null
  const today = new Date()
  // Append T00:00:00 to force local-time parsing (bare date strings parse as UTC midnight,
  // which causes off-by-one errors for users in UTC+ timezones near midnight).
  const start = new Date(season.start + 'T00:00:00')
  const diff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  if (diff < 0 || diff >= season.days) return null
  return diff + 1
}
