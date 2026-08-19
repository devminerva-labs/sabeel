// Shared test fixture for key-dua reminder resolution — run against both
// src/content/adhkar-data.ts's `findPendingKeyDua` (client, Vitest, see
// reminders.test.ts) and supabase/functions/send-reminder-push/index.ts's
// `findPendingKeyDuaReminder` (server, Deno, see
// supabase/functions/send-reminder-push/index.test.ts). Both must resolve
// every case here the same way — see plans/feat-zikr-rich-supplications.md
// "Three things must now be kept in sync by hand".
//
// Cases are expressed purely in terms of counts/repetitions, not real dhikr
// ids, so the fixture doesn't need updating every time adhkar-data.ts's
// content changes — only when the *rules* for resolving a pending key dua
// change.

export interface KeyDuaFixtureCase {
  name: string
  category: 'morning' | 'evening'
  counts: Record<string, number>
  expectPending: boolean
}

export const KEY_DUA_FIXTURE: KeyDuaFixtureCase[] = [
  {
    name: 'morning key dua not yet done today (no counts row at all)',
    category: 'morning',
    counts: {},
    expectPending: true,
  },
  {
    name: 'morning key dua done today',
    category: 'morning',
    counts: { 'morning-sayyidul-istighfar': 1 },
    expectPending: false,
  },
  {
    name: 'evening key dua not yet done today',
    category: 'evening',
    counts: {},
    expectPending: true,
  },
  {
    name: 'evening key dua done today',
    category: 'evening',
    counts: { 'evening-sayyidul-istighfar': 1 },
    expectPending: false,
  },
  {
    name: 'other dhikr in the category done, key dua still pending',
    category: 'morning',
    counts: { 'morning-01': 1, 'morning-02': 1 },
    expectPending: true,
  },
]
