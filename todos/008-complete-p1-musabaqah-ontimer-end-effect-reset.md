---
status: pending
priority: p1
issue_id: "008"
tags: [code-review, performance, musabaqah, correctness]
dependencies: []
---

# Bug 008: `onTimerEnd` in useEffect deps causes timer to reset on reference change

## Problem Statement

`MusabaqahQuiz` includes `onTimerEnd` in the timer `useEffect`'s dependency array. `onTimerEnd` is `handleTimerEnd` from `useMusabaqah`, which is a `useCallback` depending on `fetchResults`, which itself depends on `[sessionId, user?.id]`. If any ancestor component re-renders and recreates `handleTimerEnd` with a new reference, the timer effect re-runs — clearing the old interval and starting a new one. This resets `timeLeft` to a freshly-calculated value and restarts the countdown logic.

## Findings

**File:** `src/components/musabaqah/MusabaqahQuiz.tsx:38-49`
```ts
useEffect(() => {
  const interval = setInterval(...)
  return () => clearInterval(interval)
}, [endsAt, onTimerEnd])   // <-- onTimerEnd can change reference
```

**File:** `src/hooks/useMusabaqah.ts:126-131`
```ts
const handleTimerEnd = useCallback(async () => {
  ...
  await fetchResults()
}, [fetchResults])   // <-- recreated when fetchResults changes

const fetchResults = useCallback(async () => { ... }, [sessionId, user?.id])
```

If the parent re-renders (e.g., auth state tick), `handleTimerEnd` gets a new reference, the timer effect cleanup runs, clearing the interval mid-countdown and restarting it.

## Proposed Solutions

### Option A: Use a ref for `onTimerEnd` in the quiz component (Recommended)
```tsx
const onTimerEndRef = useRef(onTimerEnd)
useEffect(() => { onTimerEndRef.current = onTimerEnd }, [onTimerEnd])

useEffect(() => {
  const interval = setInterval(() => {
    const remaining = Math.max(0, Math.round((endsAt - Date.now()) / 1000))
    setTimeLeft(remaining)
    if (remaining <= 0 && !timerEndedRef.current) {
      timerEndedRef.current = true
      clearInterval(interval)
      onTimerEndRef.current()   // always latest
    }
  }, 1000)
  return () => clearInterval(interval)
}, [endsAt])  // only endsAt in deps
```
- **Pros:** Timer only resets when `endsAt` changes (which is correct), always calls latest handler
- **Effort:** Small

### Option B: Stabilize `handleTimerEnd` in the hook
- Remove `fetchResults` from `handleTimerEnd`'s dependency and use a ref (like `fetchResultsRef` already in the hook).
- **Effort:** Small

## Recommended Action

Option A (quiz-side ref) + combine with fixing `fetchResultsRef` pattern already used in the hook.

## Technical Details

- **Affected files:** `src/components/musabaqah/MusabaqahQuiz.tsx`
- **Affected lines:** 38-49

## Acceptance Criteria

- [ ] Timer does not reset when parent components re-render
- [ ] `onTimerEnd` is always the latest version when called
- [ ] Timer correctly ends at 0 and triggers results flow

## Work Log

- 2026-03-08: Identified during code review
