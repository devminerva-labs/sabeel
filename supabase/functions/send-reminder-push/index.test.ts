// Deno test — mirrors src/content/__tests__/adhkar-data.test.ts. The two
// test files assert the SAME fixture cases against the client's
// findPendingKeyDua and this function's findPendingKeyDuaReminder, so a
// behavioral drift between the two (e.g. someone updates one resolution
// rule but not the other) shows up as a failing test on whichever side
// wasn't updated, not as a silent runtime difference.
//
// The fixture cases are duplicated here rather than imported from
// src/lib/__tests__/key-dua-fixture.ts on purpose — this function has no
// module-resolution path into the Vite app's src/ tree (see the comment at
// the top of index.ts). Keep both copies in sync by hand.
//
// Imports from ./key-dua.ts, not ./index.ts — the latter calls Deno.serve
// and asserts required env vars at module load, which a test must not
// trigger just to reach a pure function.

import { assertEquals } from 'jsr:@std/assert'
import { findPendingKeyDuaReminder } from './key-dua.ts'

const KEY_DUA_FIXTURE: {
  name: string
  category: 'morning' | 'evening'
  counts: Record<string, number>
  expectPending: boolean
}[] = [
  { name: 'morning key dua not yet done today (no counts row at all)', category: 'morning', counts: {}, expectPending: true },
  { name: 'morning key dua done today', category: 'morning', counts: { 'morning-sayyidul-istighfar': 1 }, expectPending: false },
  { name: 'evening key dua not yet done today', category: 'evening', counts: {}, expectPending: true },
  { name: 'evening key dua done today', category: 'evening', counts: { 'evening-sayyidul-istighfar': 1 }, expectPending: false },
  { name: 'other dhikr in the category done, key dua still pending', category: 'morning', counts: { 'morning-01': 1, 'morning-02': 1 }, expectPending: true },
]

for (const { name, category, counts, expectPending } of KEY_DUA_FIXTURE) {
  Deno.test(`findPendingKeyDuaReminder: ${name}`, () => {
    const result = findPendingKeyDuaReminder(category, counts)
    assertEquals(result !== null, expectPending)
  })
}

Deno.test('findPendingKeyDuaReminder: returns the correct title and body for the morning key dua', () => {
  assertEquals(findPendingKeyDuaReminder('morning', {}), {
    reminderTitle: 'Have you said Sayyidul Istighfar this morning?',
    reminderBody: 'The Prophet ﷺ called this the master of seeking forgiveness.',
  })
})

Deno.test('findPendingKeyDuaReminder: returns the correct title and body for the evening key dua', () => {
  assertEquals(findPendingKeyDuaReminder('evening', {}), {
    reminderTitle: 'Have you said Sayyidul Istighfar this evening?',
    reminderBody: 'The Prophet ﷺ called this the master of seeking forgiveness.',
  })
})
