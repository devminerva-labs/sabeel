import { describe, it, expect } from 'vitest'
import { toHijri } from '@/lib/hijri-date'

// Anchors verified against independent authoritative sources during
// development — see hijri-date.ts. Do not "simplify" the -32077 constant
// back to the commonly-quoted -32075 without re-checking these.
describe('toHijri', () => {
  it('matches the J2000.0 astronomical epoch (2000-01-01 = JDN 2451545)', () => {
    const h = toHijri(new Date('2000-01-01T12:00:00'))
    expect(`${h.day} ${h.monthName} ${h.year}`).toBe('24 Ramadan 1420')
  })

  it('matches the globally-announced Ramadan 1446 start date', () => {
    const h = toHijri(new Date('2025-03-01T12:00:00'))
    expect(h.year).toBe(1446)
    expect(h.month).toBe(9) // Ramadan
    expect(h.day).toBe(1)
  })

  it('matches a well-documented historical reference (2001-09-11)', () => {
    const h = toHijri(new Date('2001-09-11T12:00:00'))
    expect(h.year).toBe(1422)
    expect(h.month).toBe(6) // Jumada al-Thani
    expect(h.day).toBe(22)
  })
})
