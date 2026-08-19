# fix: iOS audio, persistent auth, cross-device sync, manual bookmarks

## Overview

Four targeted fixes for Sabeel PWA:

1. **Play Surah** — still silent on iOS Safari despite previous fixes
2. **Persistent auth** — users silently logged out after session expiry, no recovery
3. **Cross-device reading sync** — reading position stays device-local
4. **Manual page bookmarks** — users cannot save a "favourite" page

---

## Issue 1: Play Surah Button on iOS Safari

### Root cause (after all previous fixes)

All previous fixes are live: fresh `Audio` element per play, `audio.load()`, `AbortError` silenced, user-visible error on failure. The button still fails because:

- In `stop()`, we set `audioRef.current = null`. `playNext()` then calls `new Audio()` **mid-call-stack** (inside `toggle → play → stop → playNext`), not at the very top of the user gesture handler.
- iOS Safari considers `audio.play()` valid only if either (a) the `Audio` element was created at the top of the gesture stack, or (b) an `AudioContext` has already been unlocked by a prior gesture.
- Setting `src = ''` in `stop()` also marks the element as tainted on iOS — the next `load()` + `play()` on that same element can still fail.

### Fix

Two changes to `useSurahAudio`:

#### 1a — Pre-create the `Audio` element once at hook mount (never null it)

```typescript
// src/components/QuranReader.tsx — useSurahAudio hook

// Initialize ref with a real element on mount (not null)
const audioRef = useRef<HTMLAudioElement>(new Audio())

const stop = useCallback(() => {
  const audio = audioRef.current
  audio.onended  = null
  audio.onerror  = null
  audio.oncanplay = null
  audio.pause()
  // DON'T clear src to '' — that taints the element on iOS
  // DON'T null the ref — we reuse the same element every play
  queueRef.current = []
  indexRef.current = 0
  setPlayingSurah(null)
  setCurrentAyah(0)
  setIsLoading(false)
}, [])

// playNext — no longer needs the "if (!audioRef.current) new Audio()" guard
const playNext = useCallback(() => {
  const queue = queueRef.current
  const idx   = indexRef.current
  const verse = queue[idx]
  if (!verse) { stop(); return }

  setCurrentAyah(verse.ayah)
  const audio = audioRef.current
  audio.onended  = null
  audio.onerror  = null
  audio.oncanplay = null
  audio.src = ayahAudioUrl(verse.surah, verse.ayah)
  audio.load()  // keep — required for iOS 17.2+
  setIsLoading(true)
  audio.oncanplay = () => setIsLoading(false)
  audio.onended  = () => { indexRef.current++; playNext() }
  audio.onerror  = () => { indexRef.current++; playNext() }

  audio.play().catch((err: unknown) => {
    if (err instanceof DOMException && err.name === 'AbortError') return
    const name = err instanceof DOMException ? err.name : 'UnknownError'
    setPlayError(name === 'NotAllowedError'
      ? 'Tap the button again to play audio'
      : 'Could not load audio — check your connection')
    stop()
  })
}, [stop])

// Unmount cleanup — now just pauses and clears handlers
useEffect(() => {
  return () => {
    const audio = audioRef.current
    audio.onended  = null
    audio.onerror  = null
    audio.oncanplay = null
    audio.pause()
    queueRef.current = []
  }
}, [])
```

#### 1b — AudioContext unlock on first tap (belt-and-suspenders)

Add a module-level singleton unlock that fires once globally on first user interaction. This unlocks the entire iOS audio subsystem regardless of element state.

```typescript
// src/lib/audio-unlock.ts  (new file — ~10 lines)
let unlocked = false

export function unlockAudioContext() {
  if (unlocked || typeof window === 'undefined') return
  unlocked = true
  try {
    const AudioContext = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof window.AudioContext }).webkitAudioContext
    if (!AudioContext) return
    const ctx = new AudioContext()
    ctx.resume().then(() => ctx.close()).catch(() => {})
  } catch { /* silent */ }
}
```

Call it in the play button's `onClick` handler (in `QuranReader.tsx`) before `toggle()`:

```tsx
// Inside the play button onClick:
import { unlockAudioContext } from '@/lib/audio-unlock'

onClick={() => {
  unlockAudioContext()
  toggleSurahAudio(surah, verses)
}}
```

### Files changed

| File | Change |
|------|--------|
| `src/components/QuranReader.tsx` | Pre-create Audio element on hook init; remove null-on-stop; call unlockAudioContext on button click |
| `src/lib/audio-unlock.ts` | New — singleton AudioContext unlock |

---

## Issue 2: Users Getting Logged Out

### Root cause

`onAuthStateChange` fires `SIGNED_OUT` whenever `refreshSession()` fails (expired or already-rotated refresh token). The current code **silently clears the user** — no message, no recovery prompt. From the user's perspective, their data just disappears.

There are two sub-cases:
- **Refresh token expired** (60 days inactivity): nothing can be done except re-login — but the user deserves a clear message
- **Race condition** (multiple tab refreshes rotating the token): `refreshSession()` fails with "Invalid Refresh Token: Already Used" — a second call would succeed but we give up immediately

### Fix

Three changes to `src/hooks/useAuth.ts`:

#### 2a — Persist "was-logged-in" flag in localStorage

```typescript
// On SIGNED_IN, mark flag
if (user) {
  localStorage.setItem('sabeel-was-logged-in', '1')
  // ... existing profile/sync logic
}

// On explicit signOut(), clear flag
async function signOut() {
  localStorage.removeItem('sabeel-was-logged-in')
  await apiSignOut()
  setState({ user: null, session: null, isLoading: false })
}
```

#### 2b — Expose `sessionExpired` state; show recovery UI

Add `sessionExpired: boolean` to `AuthState`. Set it to `true` when `SIGNED_OUT` fires AND the flag exists (meaning the user was previously logged in but NOT by their own choice):

```typescript
interface AuthState {
  user: User | null
  session: Session | null
  isLoading: boolean
  sessionExpired: boolean   // ← new
}

// In onAuthStateChange:
if (_event === 'SIGNED_OUT') {
  const wasLoggedIn = !!localStorage.getItem('sabeel-was-logged-in')
  setState({ user: null, session: null, isLoading: false, sessionExpired: wasLoggedIn })
  return
}
```

#### 2c — Retry refreshSession once on visibility change before giving up

```typescript
const handleVisibility = async () => {
  if (document.visibilityState !== 'visible') return
  try {
    const { data: { session } } = await supabase!.auth.getSession()
    if (!session) return

    const nowSec = Math.floor(Date.now() / 1000)
    if ((session.expires_at ?? 0) < nowSec + 60) {
      const { error } = await supabase!.auth.refreshSession()
      if (error) {
        // First attempt failed — wait 1s and try once more
        // (handles "already used" race when multiple tabs refresh simultaneously)
        await new Promise(r => setTimeout(r, 1000))
        await supabase!.auth.refreshSession()
      }
    } else {
      setState((prev) => ({ ...prev, user: session.user, session, isLoading: false }))
    }
  } catch { /* onAuthStateChange handles any resulting state change */ }
}
```

#### 2d — Show "Session expired" banner in the app shell

In `src/App.tsx` (or root layout), consume `sessionExpired` from `useAuth()` and show a banner:

```tsx
const { sessionExpired } = useAuth()

{sessionExpired && (
  <div className="fixed top-0 inset-x-0 z-50 bg-amber-500 text-white text-sm px-4 py-2 text-center">
    Your session expired. Please{' '}
    <Link to="/auth/login" className="underline font-semibold">sign in again</Link>.
  </div>
)}
```

### Files changed

| File | Change |
|------|--------|
| `src/hooks/useAuth.ts` | Add `sessionExpired` state, localStorage flag, retry on visibility, clear flag on explicit signOut |
| `src/App.tsx` (or root layout) | Show session-expired banner |

---

## Issue 3: Cross-Device Reading Position Sync

### What's already there

- `ReadingBookmarkRecord { juzNumber, page, updatedAt }` in Dexie (PK: `juzNumber`)
- `readingBookmarks` Dexie table (schema v6)
- No `syncedAt` field — no server sync
- No Supabase table for reading bookmarks

### Sync architecture

Follow the exact same pull/push pattern as `prayer-log.api.ts`:
- **Push**: after every page flip in `QuranReader.tsx`, debounced 1 second, call `syncReadingBookmark()`
- **Pull**: on login (in `useAuth.ts`), call `pullReadingBookmarks()`
- **Conflict resolution**: last-write-wins via `updated_at` comparison

### Changes

#### 3a — Supabase migration `supabase/migrations/012_reading_bookmarks.sql`

```sql
-- Reading bookmarks: one row per user per juz (last-read page)
CREATE TABLE reading_bookmarks (
  user_id    UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  juz_number SMALLINT NOT NULL CHECK (juz_number BETWEEN 1 AND 30),
  page       SMALLINT NOT NULL CHECK (page >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, juz_number)
);

ALTER TABLE reading_bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own reading bookmarks"
  ON reading_bookmarks FOR ALL
  TO authenticated
  USING  ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

GRANT ALL ON reading_bookmarks TO authenticated;

-- Manual bookmarks: named pages saved by the user
CREATE TABLE manual_bookmarks (
  id         BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  user_id    UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  juz_number SMALLINT NOT NULL CHECK (juz_number BETWEEN 1 AND 30),
  page       SMALLINT NOT NULL CHECK (page >= 0),
  label      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, juz_number, page)
);

ALTER TABLE manual_bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own manual bookmarks"
  ON manual_bookmarks FOR ALL
  TO authenticated
  USING  ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

GRANT ALL ON manual_bookmarks TO authenticated;
```

#### 3b — `src/lib/db.ts` — bump to version 7

Add `syncedAt` to `ReadingBookmarkRecord`, add `manualBookmarks` table:

```typescript
export interface ReadingBookmarkRecord {
  juzNumber: number  // PK
  page: number
  updatedAt: string
  syncedAt?: string  // ← new
}

export interface ManualBookmarkRecord {
  id?: number        // auto-increment PK
  juzNumber: number
  page: number
  label?: string
  createdAt: string
  updatedAt: string
  syncedAt?: string
}

// In SabeelDB constructor — version 7:
this.version(7).stores({
  quranProgress:    '++id, ramadanYear, [juzId+ramadanYear], syncedAt',
  surahProgress:    '++id, ramadanYear, [surahId+ramadanYear], syncedAt',
  adhkarSessions:   '++id, [sessionDate+category], syncedAt',
  prayerLogs:       '++id, [date+prayer], syncedAt',
  voluntaryPrayers: '++id, [date+type], syncedAt',
  quranCache:       'juzNumber',
  tafsirCache:      'surahAyah',
  readingBookmarks: 'juzNumber',              // unchanged schema, syncedAt stored not indexed
  manualBookmarks:  '++id, juzNumber, [juzNumber+page]',  // ← new
})

// Also add manualBookmarks Table declaration:
manualBookmarks!: Table<ManualBookmarkRecord>
```

#### 3c — `src/lib/api/reading-bookmark.api.ts` (new file)

```typescript
import { supabase } from '@/lib/supabase/client'
import { db } from '@/lib/db'

export async function syncReadingBookmark(
  userId: string,
  record: { juzNumber: number; page: number; updatedAt: string }
): Promise<void> {
  if (!supabase) return
  const { error } = await supabase
    .from('reading_bookmarks')
    .upsert(
      { user_id: userId, juz_number: record.juzNumber, page: record.page, updated_at: record.updatedAt },
      { onConflict: 'user_id,juz_number' }
    )
  if (error) {
    console.error('[sync] reading_bookmarks upsert failed:', error.message)
  }
}

export async function pullReadingBookmarks(userId: string): Promise<void> {
  if (!supabase) return
  const { data, error } = await supabase
    .from('reading_bookmarks')
    .select('*')
    .eq('user_id', userId)
  if (error || !data || data.length === 0) return

  const now = new Date().toISOString()
  for (const row of data) {
    const existing = await db.readingBookmarks.get(row.juz_number)
    if (existing) {
      if (new Date(row.updated_at) > new Date(existing.updatedAt)) {
        await db.readingBookmarks.put({ juzNumber: row.juz_number, page: row.page, updatedAt: row.updated_at, syncedAt: now })
      }
    } else {
      await db.readingBookmarks.put({ juzNumber: row.juz_number, page: row.page, updatedAt: row.updated_at, syncedAt: now })
    }
  }
}
```

#### 3d — Call sync in `src/components/QuranReader.tsx`

In `QuranReader`, bookmark saves happen via `db.readingBookmarks.put(...)` on every `currentPage` change. After the Dexie put, fire the Supabase sync (debounced):

```typescript
// Near the top of QuranReader component:
const { user } = useAuth()
const syncTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

// In the useEffect that saves to Dexie on page change — add after the db.put:
if (user?.id) {
  if (syncTimeout.current) clearTimeout(syncTimeout.current)
  syncTimeout.current = setTimeout(() => {
    syncReadingBookmark(user.id, { juzNumber, page: currentPage, updatedAt: new Date().toISOString() }).catch(console.error)
  }, 1000)
}
```

#### 3e — Pull on login in `src/hooks/useAuth.ts`

```typescript
import { pullReadingBookmarks } from '@/lib/api/reading-bookmark.api'

// In onAuthStateChange, after pullAdhkarSessions:
pullReadingBookmarks(user.id).catch(console.error)
```

### Files changed

| File | Change |
|------|--------|
| `supabase/migrations/012_reading_bookmarks.sql` | New — `reading_bookmarks` + `manual_bookmarks` tables with RLS |
| `src/lib/db.ts` | Version 7: add `syncedAt` to `ReadingBookmarkRecord`, add `ManualBookmarkRecord`, add `manualBookmarks` table |
| `src/lib/api/reading-bookmark.api.ts` | New — `syncReadingBookmark`, `pullReadingBookmarks` |
| `src/components/QuranReader.tsx` | Debounced sync call after Dexie put |
| `src/hooks/useAuth.ts` | `pullReadingBookmarks(user.id)` on login |

---

## Issue 4: Manual Page Bookmarks

### Feature description

A bookmark icon appears in the `QuranReader` page header/footer area. Tapping it:
- Saves the current `juzNumber + page` to the local `manualBookmarks` Dexie table
- Syncs to Supabase (when logged in)
- Shows a filled icon if the current page is already bookmarked
- Tapping the filled icon **removes** the bookmark

Bookmarks are accessible from a "Bookmarks" section on the Quran page (below the Juz grid).

### New hook: `src/hooks/useManualBookmarks.ts`

```typescript
import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback } from 'react'
import { db } from '@/lib/db'
import { syncManualBookmark, deleteManualBookmark } from '@/lib/api/manual-bookmark.api'

export function useManualBookmarks(juzNumber: number, userId?: string) {
  const bookmarks = useLiveQuery(
    () => db.manualBookmarks.where('juzNumber').equals(juzNumber).toArray(),
    [juzNumber],
    []
  )

  const isBookmarked = useCallback(
    (page: number) => bookmarks?.some((b) => b.page === page) ?? false,
    [bookmarks]
  )

  const toggleBookmark = useCallback(
    async (page: number) => {
      const existing = bookmarks?.find((b) => b.page === page)
      if (existing) {
        await db.manualBookmarks.delete(existing.id!)
        if (userId) {
          deleteManualBookmark(userId, juzNumber, page).catch(console.error)
        }
      } else {
        const now = new Date().toISOString()
        await db.manualBookmarks.add({ juzNumber, page, createdAt: now, updatedAt: now })
        if (userId) {
          syncManualBookmark(userId, { juzNumber, page, updatedAt: now }).catch(console.error)
        }
      }
    },
    [bookmarks, juzNumber, userId]
  )

  return { bookmarks, isBookmarked, toggleBookmark }
}
```

### New API: `src/lib/api/manual-bookmark.api.ts`

```typescript
import { supabase } from '@/lib/supabase/client'
import { db } from '@/lib/db'

export async function syncManualBookmark(
  userId: string,
  record: { juzNumber: number; page: number; updatedAt: string; label?: string }
): Promise<void> {
  if (!supabase) return
  const { error } = await supabase
    .from('manual_bookmarks')
    .upsert(
      { user_id: userId, juz_number: record.juzNumber, page: record.page, label: record.label ?? null, updated_at: record.updatedAt },
      { onConflict: 'user_id,juz_number,page' }
    )
  if (error) console.error('[sync] manual_bookmarks upsert failed:', error.message)
}

export async function deleteManualBookmark(userId: string, juzNumber: number, page: number): Promise<void> {
  if (!supabase) return
  const { error } = await supabase
    .from('manual_bookmarks')
    .delete()
    .eq('user_id', userId)
    .eq('juz_number', juzNumber)
    .eq('page', page)
  if (error) console.error('[sync] manual_bookmarks delete failed:', error.message)
}

export async function pullManualBookmarks(userId: string): Promise<void> {
  if (!supabase) return
  const { data, error } = await supabase
    .from('manual_bookmarks')
    .select('*')
    .eq('user_id', userId)
  if (error || !data || data.length === 0) return

  const now = new Date().toISOString()
  const records = data.map((row) => ({
    juzNumber: row.juz_number as number,
    page: row.page as number,
    label: row.label ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    syncedAt: now,
  }))
  await db.manualBookmarks.bulkPut(records)
}
```

### UI: Bookmark button in `QuranReader.tsx`

Add a bookmark icon to the existing page navigation bar (near the page number display):

```tsx
// In QuranReader — pass userId and hook
const { isBookmarked, toggleBookmark } = useManualBookmarks(juzNumber, user?.id)

// In the page footer / navigation strip (near currentPage display):
<button
  onClick={() => toggleBookmark(currentPage)}
  className="p-2 rounded-lg transition-colors hover:bg-primary/10"
  aria-label={isBookmarked(currentPage) ? 'Remove bookmark' : 'Add bookmark'}
>
  {isBookmarked(currentPage) ? (
    <svg className="w-5 h-5 fill-primary" viewBox="0 0 24 24">
      <path d="M5 3h14a1 1 0 0 1 1 1v17.438l-8-4-8 4V4a1 1 0 0 1 1-1z"/>
    </svg>
  ) : (
    <svg className="w-5 h-5 stroke-primary fill-none" viewBox="0 0 24 24" strokeWidth={2}>
      <path strokeLinecap="round" d="M5 3h14a1 1 0 0 1 1 1v17.438l-8-4-8 4V4a1 1 0 0 1 1-1z"/>
    </svg>
  )}
</button>
```

### Pull on login in `useAuth.ts`

```typescript
import { pullManualBookmarks } from '@/lib/api/manual-bookmark.api'

// In onAuthStateChange:
pullManualBookmarks(user.id).catch(console.error)
```

### Bookmarks list in `QuranPage.tsx`

Add a `BookmarksList` component below the juz grid that lists all manual bookmarks sorted by `createdAt` desc. Each item taps to open that juz at that page.

```tsx
function BookmarksList({ onOpen }: { onOpen: (juz: number, page: number) => void }) {
  const bookmarks = useLiveQuery(
    () => db.manualBookmarks.orderBy('createdAt').reverse().toArray(),
    []
  )
  if (!bookmarks || bookmarks.length === 0) return null
  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Bookmarks</h2>
      {bookmarks.map((b) => {
        const juz = JUZ_DATA.find((j) => j.id === b.juzNumber)
        return (
          <button
            key={b.id}
            onClick={() => onOpen(b.juzNumber, b.page)}
            className="w-full text-left rounded-lg border border-border p-3 hover:bg-muted/50 transition-colors flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-medium">Juz {b.juzNumber} · Page {b.page + 1}</p>
              {juz && <p className="text-xs text-muted-foreground">{juz.name}</p>}
            </div>
            <svg className="w-4 h-4 fill-primary opacity-60" viewBox="0 0 24 24">
              <path d="M5 3h14a1 1 0 0 1 1 1v17.438l-8-4-8 4V4a1 1 0 0 1 1-1z"/>
            </svg>
          </button>
        )
      })}
    </div>
  )
}
```

### Files changed

| File | Change |
|------|--------|
| `src/hooks/useManualBookmarks.ts` | New — `useLiveQuery`-based hook, `isBookmarked`, `toggleBookmark` |
| `src/lib/api/manual-bookmark.api.ts` | New — `syncManualBookmark`, `deleteManualBookmark`, `pullManualBookmarks` |
| `src/components/QuranReader.tsx` | Add bookmark icon button near page navigation |
| `src/hooks/useAuth.ts` | `pullManualBookmarks(user.id)` on login |
| `src/pages/QuranPage.tsx` | Add `BookmarksList` component below juz grid |
| `src/lib/db.ts` | (done in Issue 3) |
| `supabase/migrations/012_reading_bookmarks.sql` | (done in Issue 3) |

---

## Complete File Change Summary

| File | Issues |
|------|--------|
| `src/lib/audio-unlock.ts` | 1 |
| `src/components/QuranReader.tsx` | 1, 3, 4 |
| `src/hooks/useAuth.ts` | 2, 3, 4 |
| `src/App.tsx` | 2 |
| `src/lib/db.ts` | 3 |
| `src/lib/api/reading-bookmark.api.ts` | 3 |
| `src/lib/api/manual-bookmark.api.ts` | 4 |
| `src/hooks/useManualBookmarks.ts` | 4 |
| `src/pages/QuranPage.tsx` | 4 |
| `supabase/migrations/012_reading_bookmarks.sql` | 3, 4 |

---

## Acceptance Criteria

- [ ] Tapping "Play Surah" on iOS Safari PWA starts audio and plays verse-by-verse
- [ ] On repeat taps (stop/start), audio plays every time without silent failure
- [ ] If playback is still blocked, a user-visible error label appears
- [ ] Users who are logged in are not silently logged out when the PWA is backgrounded and reopened
- [ ] When a session truly expires (60-day inactive), a "session expired" banner appears with a Sign In link
- [ ] After reading Juz 5 page 12 on Device A, opening Sabeel on Device B shows page 12 when opening Juz 5
- [ ] The "Continue Reading" card on QuranPage and Dashboard reflects the synced position
- [ ] Tapping the bookmark icon on a Quran page saves it; the icon fills in
- [ ] Tapping the filled icon removes the bookmark
- [ ] Bookmarks appear in the list on QuranPage; tapping opens the reader at that page
- [ ] Bookmarks sync to Supabase and appear on a second device after login
