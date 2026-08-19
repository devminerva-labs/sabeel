// Split out from index.ts so this pure logic can be unit-tested (see
// index.test.ts) without importing index.ts itself — that module calls
// Deno.serve(...) and asserts required env vars at load time, both of
// which are side effects a test file must not trigger just to reach a
// pure function.
//
// Mirrors the `keyDua` entries in src/content/adhkar-data.ts by hand — this
// function has no import path into the Vite app's content (different
// runtime, no shared module resolution — same reason the window/priority
// logic in index.ts is duplicated rather than imported). Keep this in sync
// whenever a keyDua entry is added/changed/removed client-side.
export const KEY_DUA_REMINDERS: Record<
  string,
  { category: 'morning' | 'evening'; repetitions: number; reminderTitle: string; reminderBody: string }
> = {
  'morning-sayyidul-istighfar': {
    category: 'morning',
    repetitions: 1,
    reminderTitle: 'Have you said Sayyidul Istighfar this morning?',
    reminderBody: 'The Prophet ﷺ called this the master of seeking forgiveness.',
  },
  'evening-sayyidul-istighfar': {
    category: 'evening',
    repetitions: 1,
    reminderTitle: 'Have you said Sayyidul Istighfar this evening?',
    reminderBody: 'The Prophet ﷺ called this the master of seeking forgiveness.',
  },
}

export function findPendingKeyDuaReminder(
  category: 'morning' | 'evening',
  counts: Record<string, number>,
): { reminderTitle: string; reminderBody: string } | null {
  for (const [duaId, meta] of Object.entries(KEY_DUA_REMINDERS)) {
    if (meta.category === category && (counts[duaId] ?? 0) < meta.repetitions) {
      return { reminderTitle: meta.reminderTitle, reminderBody: meta.reminderBody }
    }
  }
  return null
}
