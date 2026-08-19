import { describe, it, expect } from 'vitest'
import { computeStreak, computeOnTimeRate } from '@/lib/salah-streak'

function dateNDaysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toLocaleDateString('sv-SE')
}

describe('computeStreak', () => {
  it('counts consecutive complete days', () => {
    const today = dateNDaysAgo(0)
    const complete = new Set([dateNDaysAgo(0), dateNDaysAgo(1), dateNDaysAgo(2)])
    const streak = computeStreak(today, (d) => complete.has(d))
    expect(streak).toBe(3)
  })

  it('stops at the first missed day once grace is used', () => {
    const today = dateNDaysAgo(0)
    // today and yesterday complete, day-2 missing, day-3 complete but unreachable
    const complete = new Set([dateNDaysAgo(0), dateNDaysAgo(1), dateNDaysAgo(3)])
    const streak = computeStreak(today, (d) => complete.has(d))
    // day-2 consumes the one grace token (doesn't add to streak, doesn't break it),
    // day-3 is complete and counts, but a second miss would have broken it
    expect(streak).toBe(3)
  })

  it('breaks the streak on a second miss within the same 7-day window', () => {
    const today = dateNDaysAgo(0)
    const complete = new Set([dateNDaysAgo(0)]) // only today; days 1 and 2 are missed
    const streak = computeStreak(today, (d) => complete.has(d))
    expect(streak).toBe(1)
  })
})

describe('computeOnTimeRate', () => {
  it('returns 0 for no entries', () => {
    expect(computeOnTimeRate([], () => null)).toBe(0)
  })

  it('counts a prayer within the window as on time', () => {
    const start = new Date('2026-01-01T12:00:00Z')
    const prayedAt = new Date('2026-01-01T13:00:00Z').toISOString() // 1h after
    const rate = computeOnTimeRate(
      [{ date: '2026-01-01', prayer: 'dhuhr', prayedAt }],
      () => start,
    )
    expect(rate).toBe(1)
  })

  it('counts a prayer outside the window as late', () => {
    const start = new Date('2026-01-01T12:00:00Z')
    const prayedAt = new Date('2026-01-01T16:00:00Z').toISOString() // 4h after
    const rate = computeOnTimeRate(
      [{ date: '2026-01-01', prayer: 'dhuhr', prayedAt }],
      () => start,
    )
    expect(rate).toBe(0)
  })
})
