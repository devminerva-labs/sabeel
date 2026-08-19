import { describe, it, expect } from 'vitest'
import { findPendingKeyDua } from '@/content/adhkar-data'
import { KEY_DUA_FIXTURE } from '@/lib/__tests__/key-dua-fixture'

describe('findPendingKeyDua', () => {
  it.each(KEY_DUA_FIXTURE)('$name', ({ category, counts, expectPending }) => {
    const result = findPendingKeyDua(category, counts)
    expect(result !== null).toBe(expectPending)
  })

  it('returns the correct reminder title for the morning key dua', () => {
    expect(findPendingKeyDua('morning', {})?.reminderTitle).toBe('Have you said Sayyidul Istighfar this morning?')
  })

  it('returns the correct reminder title for the evening key dua', () => {
    expect(findPendingKeyDua('evening', {})?.reminderTitle).toBe('Have you said Sayyidul Istighfar this evening?')
  })

  it('returns null for a category with no keyDua entries', () => {
    expect(findPendingKeyDua('after_prayer', {})).toBeNull()
  })

  it('returns a non-empty reminder body alongside the title', () => {
    expect(findPendingKeyDua('morning', {})?.reminderBody).toBe(
      'The Prophet ﷺ called this the master of seeking forgiveness.',
    )
  })
})
