import { describe, it, expect } from 'vitest'
import {
  currentPrayerWindow,
  currentZikrWindow,
  computeSalahReminder,
  computeZikrReminder,
  computeQuranReminder,
  pickActiveReminder,
} from '@/lib/reminders'
import { getPrayerTimes } from '@/lib/prayer-times'

// Fixed date; no saved coordinates in the test environment so this resolves
// against the Makkah fallback in prayer-times.ts — deterministic either way.
const TEST_DATE = new Date('2026-03-15T12:00:00Z')

describe('currentPrayerWindow', () => {
  it('returns null before Fajr', () => {
    const times = getPrayerTimes(TEST_DATE)
    expect(currentPrayerWindow(new Date(times.fajr.getTime() - 60_000))).toBeNull()
  })

  it('opens the fajr window right at Fajr time', () => {
    const times = getPrayerTimes(TEST_DATE)
    expect(currentPrayerWindow(new Date(times.fajr.getTime() + 60_000))).toBe('fajr')
  })

  it('rolls over to the dhuhr window at Dhuhr time', () => {
    const times = getPrayerTimes(TEST_DATE)
    expect(currentPrayerWindow(new Date(times.dhuhr.getTime() + 60_000))).toBe('dhuhr')
  })

  it('stays in the isha window through the night (until next Fajr)', () => {
    const times = getPrayerTimes(TEST_DATE)
    expect(currentPrayerWindow(new Date(times.isha.getTime() + 3 * 60 * 60 * 1000))).toBe('isha')
  })
})

describe('currentZikrWindow', () => {
  it('is morning between Fajr and sunrise', () => {
    const times = getPrayerTimes(TEST_DATE)
    const mid = new Date((times.fajr.getTime() + times.sunrise.getTime()) / 2)
    expect(currentZikrWindow(mid)).toBe('morning')
  })

  it('is evening between Asr and Maghrib', () => {
    const times = getPrayerTimes(TEST_DATE)
    const mid = new Date((times.asr.getTime() + times.maghrib.getTime()) / 2)
    expect(currentZikrWindow(mid)).toBe('evening')
  })

  it('closes the morning window exactly at sunrise', () => {
    const times = getPrayerTimes(TEST_DATE)
    expect(currentZikrWindow(times.sunrise)).toBeNull()
  })

  it('is null outside both windows', () => {
    const times = getPrayerTimes(TEST_DATE)
    expect(currentZikrWindow(times.dhuhr)).toBeNull()
  })
})

describe('computeSalahReminder', () => {
  it('fires when the current window prayer has not been prayed', () => {
    const times = getPrayerTimes(TEST_DATE)
    const reminder = computeSalahReminder(new Date(times.fajr.getTime() + 60_000), null)
    expect(reminder?.type).toBe('salah')
    expect(reminder?.id).toContain('fajr')
  })

  it('is silent once marked prayed', () => {
    const times = getPrayerTimes(TEST_DATE)
    expect(computeSalahReminder(new Date(times.fajr.getTime() + 60_000), 'prayed')).toBeNull()
  })

  it('is silent before any window has opened today', () => {
    const times = getPrayerTimes(TEST_DATE)
    expect(computeSalahReminder(new Date(times.fajr.getTime() - 60_000), null)).toBeNull()
  })
})

describe('computeZikrReminder', () => {
  it('fires the generic category copy during an open window when not completed', () => {
    const times = getPrayerTimes(TEST_DATE)
    const mid = new Date((times.fajr.getTime() + times.sunrise.getTime()) / 2)
    const reminder = computeZikrReminder(mid, false, null)
    expect(reminder?.type).toBe('zikr')
    expect(reminder?.id).toContain('morning')
    expect(reminder?.title).toBe('Morning adhkar — a few minutes of remembrance')
  })

  it('is silent once completed, even with a pending key dua', () => {
    const times = getPrayerTimes(TEST_DATE)
    const mid = new Date((times.fajr.getTime() + times.sunrise.getTime()) / 2)
    expect(computeZikrReminder(mid, true, { reminderTitle: 'Have you said X?', reminderBody: 'Body.' })).toBeNull()
  })

  it('uses the key dua reminder title and body when one is pending', () => {
    const times = getPrayerTimes(TEST_DATE)
    const mid = new Date((times.fajr.getTime() + times.sunrise.getTime()) / 2)
    const reminder = computeZikrReminder(mid, false, {
      reminderTitle: 'Have you said Sayyidul Istighfar this morning?',
      reminderBody: 'The Prophet ﷺ called this the master of seeking forgiveness.',
    })
    expect(reminder?.title).toBe('Have you said Sayyidul Istighfar this morning?')
    expect(reminder?.message).toBe('The Prophet ﷺ called this the master of seeking forgiveness.')
  })

  it('keeps the same dedup id whether or not a key dua is pending', () => {
    // Regression guard: a per-dua dedup key would let this fire twice in one
    // window (once for the key dua, again for the category once the rest is
    // done) — see plans/feat-zikr-rich-supplications.md "Review changes".
    const times = getPrayerTimes(TEST_DATE)
    const mid = new Date((times.fajr.getTime() + times.sunrise.getTime()) / 2)
    const withKeyDua = computeZikrReminder(mid, false, { reminderTitle: 'Have you said X?', reminderBody: 'Body.' })
    const withoutKeyDua = computeZikrReminder(mid, false, null)
    expect(withKeyDua?.id).toBe(withoutKeyDua?.id)
  })
})

describe('computeQuranReminder', () => {
  it('fires when there has been no engagement today', () => {
    expect(computeQuranReminder(TEST_DATE, false)?.type).toBe('quran')
  })

  it('is silent once engaged', () => {
    expect(computeQuranReminder(TEST_DATE, true)).toBeNull()
  })
})

describe('pickActiveReminder', () => {
  it('prioritizes salah over zikr and quran', () => {
    const times = getPrayerTimes(TEST_DATE)
    const mid = new Date((times.fajr.getTime() + times.sunrise.getTime()) / 2)
    const reminder = pickActiveReminder(mid, {
      salahStatus: null,
      zikrCompleted: false,
      pendingKeyDua: null,
      quranEngaged: false,
    })
    expect(reminder?.type).toBe('salah')
  })

  it('falls back to zikr once salah is done', () => {
    const times = getPrayerTimes(TEST_DATE)
    const mid = new Date((times.fajr.getTime() + times.sunrise.getTime()) / 2)
    const reminder = pickActiveReminder(mid, {
      salahStatus: 'prayed',
      zikrCompleted: false,
      pendingKeyDua: null,
      quranEngaged: false,
    })
    expect(reminder?.type).toBe('zikr')
  })

  it('falls back to quran once salah and zikr are both done', () => {
    const times = getPrayerTimes(TEST_DATE)
    const mid = new Date((times.fajr.getTime() + times.sunrise.getTime()) / 2)
    const reminder = pickActiveReminder(mid, {
      salahStatus: 'prayed',
      zikrCompleted: true,
      pendingKeyDua: null,
      quranEngaged: false,
    })
    expect(reminder?.type).toBe('quran')
  })

  it('returns null once everything is done', () => {
    const times = getPrayerTimes(TEST_DATE)
    const mid = new Date((times.fajr.getTime() + times.sunrise.getTime()) / 2)
    const reminder = pickActiveReminder(mid, {
      salahStatus: 'prayed',
      zikrCompleted: true,
      pendingKeyDua: null,
      quranEngaged: true,
    })
    expect(reminder).toBeNull()
  })
})
