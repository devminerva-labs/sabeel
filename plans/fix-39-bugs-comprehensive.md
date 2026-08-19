# fix: Comprehensive Bug Fix — 39 Bugs Across Sabeel Codebase

## Overview

A full-codebase audit found **39 confirmed bugs** ranging from React Rules of Hooks violations to data loss risks, memory leaks, stale closures, race conditions, and incorrect logic. This plan addresses all of them in prioritized phases.

---

## Problem Statement

The audit covered every file in `src/` — hooks, pages, components, API layers, and the DB schema — and identified bugs across six categories:

- **React correctness** — hooks violations, stale closures, missing cleanups
- **Data integrity** — missing server sync, overwritten records, N+1 writes
- **Race conditions** — concurrent state updates, double-tap creates, unmount races
- **Date/time logic** — UTC vs local mismatch, stale `new Date()` in memos
- **UX correctness** — wrong headers, error state persists, audio errors disappear
- **Production risk** — TEMP code left in, hardcoded admin IDs

---

## All 39 Bugs

### CRITICAL

| # | File | Line | Bug |
|---|------|------|-----|
| 1 | `src/hooks/useQuranReader.ts` | 133–138 | Conditional hook call — `useQuranReaderJuz` vs `useQuranReaderSurah` called inside `if/else`. Violates Rules of Hooks; will corrupt state if `mode` changes. |
| 2 | `src/main.tsx` | 11 | **TEMP laylah-mode line ships to production** — forces night sky theme on all users forever if deployed. |

### HIGH

| # | File | Line | Bug |
|---|------|------|-----|
| 3 | `src/components/QuranReader.tsx` | 384–391 | Bookmark save effect fires immediately with `currentPage=0` before async restore resolves, overwriting saved position back to page 0 on every open. |
| 4 | `src/pages/AuthCallbackPage.tsx` | 104 | `handleAuthCallback()` return value (cleanup fn) is discarded — subscription and 10s timeout leak if component unmounts during auth. |
| 5 | `src/hooks/useRamadanContext.ts` | 5–11 | Empty `useMemo([])` — never recomputes. `dayNumber` stays wrong if left open past midnight. |
| 6 | `src/pages/DashboardPage.tsx` | 46–62 | laylah-mode only checked on `dayNumber` change; if user is on dashboard before Maghrib on day 21, mode never toggles on when Maghrib arrives. |
| 7 | `src/lib/ramadan-dates.ts` | 17 vs 33 | `getCurrentRamadanYear()` uses UTC date (`.toISOString()`), `getRamadanDayNumber()` uses local time — off-by-one day for UTC+X users near midnight. |
| 8 | `src/components/NightChecklist.tsx` | 28 | `useState(() => loadChecklist(date))` initializer runs once — checklist never resets if component stays mounted past midnight. |
| 9 | `src/hooks/useAuth.ts` | 25–32 | Race: `getSession().then(setState)` and `onAuthStateChange(setState)` run concurrently — `getSession()` can overwrite a fresher session from `onAuthStateChange`. |
| 10 | `src/hooks/useAdhkarSession.ts` | 65–83 | `markComplete` silently no-ops if called before any `increment` (no DB record exists yet). Auto-complete on 0-repetition dhikr silently fails. |
| 11 | `src/components/AyahDetailSheet.tsx` | 48–55 | Audio event listeners (`canplay`, `ended`, `error`) added on every ayah open but never removed — accumulate with each open, causing multiple callbacks per event. |
| 12 | `src/pages/HalaqahPage.tsx` | 243 | `setTimeout(() => onBack(), 800)` fires on unmounted component after halaqah creation — classic unmounted state update / memory leak. |
| 13 | `src/hooks/useSurahProgress.ts` | 68–71 | `statusMap` is a new `Map` on every render; `getStatus`, `setStatusIf`, `cycleStatus` all have `statusMap` as dep — callbacks recreated every render, defeating memoization. |
| 14 | `src/lib/api/quran-progress.api.ts` | 94–108 | Comment says "use bulkPut for efficiency" but code does 30 sequential `await` IndexedDB operations (N+1 pattern). |

### MEDIUM

| # | File | Line | Bug |
|---|------|------|-----|
| 15 | `src/hooks/useAuth.ts` | 40–41 | `pullPrayerLogs` / `pullAdhkarSessions` fire-and-forget on login — dashboard shows 0 counts briefly, no user feedback if sync fails. |
| 16 | `src/components/QuranReader.tsx` | 536 | `surahStartsOnPage` returns `true` for all groups on `currentPage === 0` — shows headers even for mid-surah entries. |
| 17 | `src/pages/QuranPage.tsx` | 376 | `startLongPress(juzId: number)` parameter shadows imported `juzId()` function — future use of the function inside callback would silently use the number. |
| 18 | `src/hooks/usePrayerLog.ts` | 43 | `togglePrayer` memo has `[date, userId]` deps — `date` is computed at hook-call time. If hook re-renders after midnight, the memo closure holds the old date string. |
| 19 | `src/pages/PrayerPage.tsx` | 97–100 | `useMemo(() => getPrayerTimes(new Date()), [method, coordsVersion])` — `new Date()` is captured at memo time; prayer times go stale if app stays open overnight. |
| 20 | `src/hooks/useVoluntaryPrayers.ts` | 32–51 | No debounce on `toggle` — double-tap reads `existing=null` twice concurrently, creates duplicate DB records. |
| 21 | `src/hooks/useVoluntaryPrayers.ts` | — | No server sync implemented despite `syncedAt` field in `VoluntaryPrayerRecord` — voluntary prayer data is silently local-only, lost on storage clear. |
| 22 | `src/pages/QuranPage.tsx` | 129–141 | "Download for offline" button always shows with no check if all juz are already cached — re-fetches all 30 juz unnecessarily on every tap. |
| 23 | `src/components/QuranReader.tsx` | 629 | `audioPlayError` only renders inside surah header block — disappears when user navigates to next page even though audio is still broken. |
| 24 | `src/pages/QuranPage.tsx` | 346 | `prefetchTimeout.current` is never cleared on component unmount — prefetch fires after the QuranGridWithReader unmounts. |
| 25 | `src/pages/LaylatulQadrPage.tsx` | 156 | Laylah page accessible year-round at `/app/laylah` but shows no message outside Ramadan — NightChecklist and night context silently missing. |
| 26 | `src/pages/QuranPage.tsx` | 63–65 | `safeYear = (ramadanYear ?? 0) as RamadanYear` — year `0` is invalid, bypasses type safety, surah progress queries return empty for outside-Ramadan users. |
| 27 | `src/lib/api/halaqah.api.ts` | 122–124 | `as unknown as Array<...>` double-cast — runtime shape of Supabase join response not validated; `.map()` silently returns `undefined` values if shape is wrong. |
| 28 | `src/pages/SettingsPage.tsx` | 30 | `user.email?.[0]?.toUpperCase() ?? '?'` — empty string `''` passes the null check but `''[0]` is `undefined`, then `.toUpperCase()` crashes. |
| 29 | `src/components/AyahDetailSheet.tsx` | 98–102 | Error state (`setError(true)`) never cleared between ayahs — if ayah 1:1 detail fails, then user opens 2:5, stale error message still shows. |
| 30 | `src/hooks/useSurahProgress.ts` | 106–135 | `cycleStatus` updates local DB without setting `syncedAt: undefined`, so data may not be picked up by the next sync sweep. |
| 31 | `src/lib/api/quran.api.ts` | 30–50 | Multi-page juz fetch: if page 1 succeeds but page 2 fails, entire operation throws — no partial caching of what was successfully fetched. |
| 32 | `src/pages/HalaqahPage.tsx` | 303–308 | No client-side validation on invite code input — accepts arbitrary strings, only fails on server round-trip. |

### LOW

| # | File | Line | Bug |
|---|------|------|-----|
| 33 | `src/pages/SettingsPage.tsx` / `src/pages/AdminPage.tsx` | multiple | Admin IDs hardcoded in two separate files with different structures — no single source of truth; maintenance burden when IDs change. |
| 34 | `src/pages/HalaqahPage.tsx` | 230–249 | Form inputs not disabled while mutation is in-flight — user can change values while creation request is pending. |
| 35 | `src/hooks/useHalaqah.ts` | 32–39 | Leaderboard `staleTime: 0` + `refetchInterval: 30s` — on tab focus after a long absence, old data shows then immediately refetches; mutation that fires during refetch can produce inconsistent state. |
| 36 | `src/hooks/useGeolocation.ts` | 12 | `hasCoords` is computed outside state — if `saveCoordinates()` is called externally (bypassing hook), `hasCoords` won't update until next render from another trigger. |
| 37 | `src/hooks/useTheme.ts` | 49 | `localStorage.setItem(STORAGE_KEY, newTheme)` — if storage is full, write fails silently; user sees theme change in UI but preference isn't persisted. |
| 38 | `src/components/QuranReader.tsx` | 403–407 | `finishCalledRef.current` never reset within a session — if user reads to last page, navigates within juz, then reaches last page again, `onFinishReading` won't fire second time (though first fire was sufficient). |
| 39 | `src/pages/PrayerPage.tsx` | 48–53 | `requestLocation()` auto-called on mount inside `useEffect` with empty `[]` deps — but `hasCoords` check uses un-reactive `getSavedCoordinates()` not state, so if user clears location and navigates away/back, geolocation is re-requested unnecessarily. |

---

## Proposed Solution

Fix bugs in three phases based on severity and risk.

### Phase 1 — Critical & Production-Risk (fix immediately)

**Files to change:**
- `src/main.tsx` — Remove TEMP laylah-mode line
- `src/hooks/useQuranReader.ts` — Fix conditional hook call (refactor to single hook with internal mode dispatch)
- `src/components/QuranReader.tsx` — Fix bookmark save race (use a `didRestoreRef` gate or delay save effect)
- `src/pages/AuthCallbackPage.tsx` — Await or properly chain cleanup from `handleAuthCallback`

```ts
// useQuranReader.ts — fix: always call both hooks, only use the active one's data
export function useQuranReader(options: UseQuranReaderOptions) {
  const juzResult = useQuranReaderJuz(
    options.mode === 'juz' ? options : { mode: 'juz', juzNumber: 0 }
  )
  const surahResult = useQuranReaderSurah(
    options.mode === 'surah' ? options : { mode: 'surah', surahNumber: 0 }
  )
  return options.mode === 'juz' ? juzResult : surahResult
}
```

### Phase 2 — High Severity Data & Logic Bugs

**Files to change:**
- `src/hooks/useRamadanContext.ts` — Add real deps or convert to a module-level cached value with a timed refresh
- `src/pages/DashboardPage.tsx` — Add a Maghrib-time interval to recheck laylah phase
- `src/lib/ramadan-dates.ts` — Unify date string generation to always use local time (sv-SE locale, not ISO)
- `src/components/NightChecklist.tsx` — Add a `useEffect` to reload checklist state when `date` changes
- `src/hooks/useAuth.ts` — Fix concurrent setState race with a ref-based "last write wins" guard
- `src/hooks/useAdhkarSession.ts` — Guard `markComplete` to create session if none exists
- `src/components/AyahDetailSheet.tsx` — Return cleanup from audio effect to remove listeners
- `src/pages/HalaqahPage.tsx` — Add `isMounted` ref guard before `setSuccess` after timeout
- `src/hooks/useSurahProgress.ts` — Fix Map recreation; wrap in `useMemo` with stable deps
- `src/lib/api/quran-progress.api.ts` — Replace N+1 loop with batch `bulkPut` (filter locally for "newer" check)

### Phase 3 — Medium & Low Severity

**Files to change:**
- `src/components/QuranReader.tsx` — Fix `surahStartsOnPage` page-0 fallback; fix `audioPlayError` display to render outside header block; add prefetch timeout cleanup on unmount
- `src/hooks/usePrayerLog.ts` / `src/hooks/useVoluntaryPrayers.ts` — Debounce toggle actions; add `syncedAt` tracking for voluntary prayers; implement server sync
- `src/pages/PrayerPage.tsx` — Recompute `times` with a daily tick (interval or `useSyncExternalStore`)
- `src/pages/QuranPage.tsx` — Add cache check before showing download button; fix `safeYear` to not use `0`; clear `prefetchTimeout` on unmount; fix `startLongPress` parameter name
- `src/pages/SettingsPage.tsx` — Guard `user.email?.[0]` against empty string; centralize admin IDs
- `src/components/AyahDetailSheet.tsx` — Clear error state when `ayah` prop changes
- `src/pages/LaylatulQadrPage.tsx` — Add "Not in Ramadan" message when accessed outside last 10 nights
- `src/hooks/useSurahProgress.ts` — Add `syncedAt: undefined` to `cycleStatus`
- `src/lib/api/halaqah.api.ts` — Add runtime shape validation before map
- `src/pages/HalaqahPage.tsx` — Disable inputs during mutation; add invite code format validation
- `src/lib/api/quran.api.ts` — Cache successfully fetched pages before next-page failure

---

## Acceptance Criteria

### Critical
- [ ] No conditional hook calls in `useQuranReader` — both sub-hooks always called
- [ ] TEMP laylah-mode line removed from `main.tsx`
- [ ] Auth callback correctly cleans up subscription and timeout on unmount
- [ ] Bookmark restored correctly on every juz open (page never reset to 0)

### High
- [ ] `useRamadanContext` recomputes when date changes
- [ ] laylah-mode activates at Maghrib without requiring page reload
- [ ] Date string uses local time throughout `ramadan-dates.ts`
- [ ] NightChecklist resets when midnight passes while mounted
- [ ] Auth state update is deterministic — no concurrent overwrite race
- [ ] `markComplete` creates a session if none exists
- [ ] Audio event listeners removed on ayah sheet close
- [ ] Halaqah creation: no setState on unmounted component
- [ ] `useSurahProgress` callbacks stable across renders
- [ ] `pullServerProgress` uses batch operations, not N+1 sequential awaits

### Medium / Low
- [ ] Voluntary prayer data syncs to server
- [ ] Quran download button checks cache before fetching
- [ ] `audioPlayError` visible even after page navigation
- [ ] Surah headers only shown when surah actually starts on that page
- [ ] `safeYear = 0` replaced with explicit outside-Ramadan guard
- [ ] Admin IDs in single config location
- [ ] Halaqah form inputs disabled during in-flight mutation
- [ ] Prayer times recalculate daily without manual interaction
- [ ] `togglePrayer` and `toggle` debounced to prevent double-tap duplicates

---

## References

### Internal

- Conditional hook fix pattern: `src/hooks/useQuranReader.ts:133`
- Bookmark bug: `src/components/QuranReader.tsx:357–391`
- Auth race: `src/hooks/useAuth.ts:25–32`
- N+1 fix: `src/lib/api/quran-progress.api.ts:94`
- Date mismatch: `src/lib/ramadan-dates.ts:17,33`
- laylah-mode control: `src/pages/DashboardPage.tsx:46–62`
- Temp code: `src/main.tsx:11`

### React Rules of Hooks
- Hooks must not be called conditionally: https://react.dev/reference/rules/rules-of-hooks

### Dexie.js Batch Operations
- `bulkPut`, `bulkAdd` for batch writes: https://dexie.org/docs/Table/Table.bulkPut()
