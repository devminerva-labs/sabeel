import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/lib/db'
import type { ReadingBookmarkRecord } from '@/lib/db'

// undefined = still loading; null = confirmed no bookmark exists yet.
// Dexie's useLiveQuery returns undefined on first render regardless of the
// querier's result, so callers need this distinction to avoid flashing an
// "empty" state for a bookmark that just hasn't loaded yet.
export function useLastReadingBookmark(): ReadingBookmarkRecord | null | undefined {
  return useLiveQuery(
    () =>
      db.readingBookmarks
        .toArray()
        .then((records) =>
          records.sort(
            (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          )[0] ?? null
        )
  )
}
