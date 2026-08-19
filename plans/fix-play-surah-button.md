# fix: Play Surah button does nothing on iOS Safari PWA

## Overview

The "Play Surah" button in the Quran reader header ornament silently fails — pressing it shows a brief flicker to the "Playing" state, then immediately reverts to "Play Surah" with no audio and no error message. Desktop browsers appear unaffected; the regression is most visible on iOS Safari PWA.

---

## Problem Statement

### What happens

1. User taps "Play Surah" button inside a surah header
2. `toggleSurahAudio(surah, verses)` is called → `play()` → `stop()` (no-op) → `playNext()` → `audio.play()` returns a **rejected Promise**
3. `.catch(() => stop())` silently resets all state
4. Button reverts to "Play Surah" — zero feedback to the user

### Root causes (ordered by likelihood)

#### 1. Audio element is reused after `stop()` — iOS rejects the next `play()` call (HIGH)

`stop()` calls `audioRef.current.pause()` then `audioRef.current.src = ''` but does **not** null out `audioRef.current`. On the next `play()`, `playNext()` reuses the same `HTMLAudioElement` with a new `src`. iOS Safari tracks user activation on the element itself; after clearing `src = ''`, it considers the element "dirty" and can reject a subsequent `play()` even within a direct user gesture handler.

**Fix**: Set `audioRef.current = null` at the end of `stop()`. `playNext()` already has the guard `if (!audioRef.current) { audioRef.current = new Audio() }`, so it will create a fresh element on every new play session.

#### 2. `audio.play()` rejection is silently swallowed with no user feedback (HIGH)

```ts
// src/components/QuranReader.tsx:63-65
audio.play().catch(() => {
  stop()
})
```

Any rejection — `NotAllowedError` (autoplay blocked), `NotSupportedError` (codec issue), `AbortError` (element state race) — calls `stop()` which resets the UI with no message. The user sees nothing except the button resetting.

**Fix**: Log the error and surface it visually (e.g., an inline error label that auto-clears after 3 seconds).

#### 3. Unmount cleanup doesn't null the ref (MEDIUM)

```ts
// src/components/QuranReader.tsx:88-92
useEffect(() => {
  return () => {
    audioRef.current?.pause()  // only pauses — handlers + ref stay alive
  }
}, [])
```

When `QuranReader` unmounts (user navigates away mid-play), the Audio element's `onended`/`onerror` handlers remain attached. `playNext()` can fire after unmount, calling `setPlayingSurah`, `setCurrentAyah`, `setIsLoading` on an unmounted component. In React 18 this doesn't throw, but it wastes work and creates confusing state.

**Fix**: Call the full `stop()` logic in the unmount cleanup (clear handlers, null ref).

---

## CDN Status

Verified active: `https://verses.quran.com/Alafasy/mp3/001001.mp3` returns valid MP3 binary data (LAME3.92 encoded). The CDN is **not** the issue.

---

## Proposed Solution

Three targeted edits to `src/components/QuranReader.tsx`, all within `useSurahAudio`:

### Change 1 — `stop()`: null out `audioRef.current` after clearing

```ts
// src/components/QuranReader.tsx — stop() useCallback
const stop = useCallback(() => {
  if (audioRef.current) {
    audioRef.current.onended = null
    audioRef.current.onerror = null
    audioRef.current.oncanplay = null
    audioRef.current.pause()
    audioRef.current.src = ''
    audioRef.current = null  // ← ADD: force fresh Audio element on next play
  }
  queueRef.current = []
  indexRef.current = 0
  setPlayingSurah(null)
  setCurrentAyah(0)
  setIsLoading(false)
}, [])
```

### Change 2 — `playNext()`: surface play rejection to the user

Add a `playError` state to the hook and expose it. In the `.catch()`, set the error message instead of just calling `stop()`:

```ts
// In useSurahAudio — add state
const [playError, setPlayError] = useState<string | null>(null)

// In playNext — replace the catch
audio.play().catch((err: unknown) => {
  const name = err instanceof DOMException ? err.name : 'UnknownError'
  if (name === 'NotAllowedError') {
    setPlayError('Tap the button again to play audio')
  } else {
    setPlayError('Could not load audio — check your connection')
  }
  stop()
})
```

In the button JSX, show the error below the play button and auto-clear it:

```tsx
{/* Error label — auto-clears after 3s */}
{playError && (
  <p className="text-xs text-red-500 mt-1">{playError}</p>
)}
```

Clear `playError` when a new play starts in `play()`:
```ts
setPlayError(null)
```

### Change 3 — Unmount cleanup: run full stop logic

```ts
useEffect(() => {
  return () => {
    if (audioRef.current) {
      audioRef.current.onended = null
      audioRef.current.onerror = null
      audioRef.current.oncanplay = null
      audioRef.current.pause()
      audioRef.current.src = ''
      audioRef.current = null
    }
    queueRef.current = []
  }
}, [])
```

---

## Files to Change

| File | Lines | Change |
|------|-------|--------|
| `src/components/QuranReader.tsx` | 20-33 (`stop`) | Add `audioRef.current = null` at end |
| `src/components/QuranReader.tsx` | 18 (state) | Add `playError` state |
| `src/components/QuranReader.tsx` | 63-65 (catch) | Replace silent `stop()` with error state + `stop()` |
| `src/components/QuranReader.tsx` | 68 (play) | Clear `playError` on new play |
| `src/components/QuranReader.tsx` | 88-92 (cleanup) | Null out ref + clear handlers on unmount |
| `src/components/QuranReader.tsx` | ~554-577 (button JSX) | Show `playError` below play button |

---

## Acceptance Criteria

- [ ] Tapping "Play Surah" on iOS Safari PWA starts audio playback
- [ ] If playback is blocked by the browser, a short error label appears below the button explaining why
- [ ] The button does not silently reset to "Play Surah" with no feedback
- [ ] Audio continues to play verse-by-verse through the full surah queue
- [ ] Tapping the button while playing stops the audio
- [ ] Navigating away from the reader page stops any in-progress audio
- [ ] No React state updates occur after the reader unmounts

---

## References

- `src/components/QuranReader.tsx` — `useSurahAudio` hook (lines 12-95), play button JSX (lines 545-577)
- `src/components/AyahDetailSheet.tsx` — the per-ayah audio hook uses `addEventListener` (better pattern) and creates a fresh `new Audio()` each time — this is the model to follow
- WebKit User Activation API: https://webkit.org/blog/13862/the-user-activation-api/
- iOS Safari autoplay policy: transient activation is required for `audio.play()` — the call chain is synchronous (click → toggle → play → playNext → audio.play()), so activation should be preserved, but reusing a dirty element can still cause rejection
