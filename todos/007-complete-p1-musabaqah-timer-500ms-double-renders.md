---
status: pending
priority: p1
issue_id: "007"
tags: [code-review, performance, musabaqah]
dependencies: []
---

# Bug 007: Timer interval at 500ms causes 2 unnecessary re-renders per second

## Problem Statement

The countdown timer fires every 500ms. Since the display shows whole seconds (`formatTime` rounds to seconds), this causes 2 re-renders per second with no visible benefit. Over a 3-minute quiz, that's 360 renders instead of 180. Combined with bug 006 (no memoization), this doubles the unnecessary work.

## Findings

**File:** `src/components/musabaqah/MusabaqahQuiz.tsx:39-48`

```ts
useEffect(() => {
  const interval = setInterval(() => {
    const remaining = Math.max(0, Math.round((endsAt - Date.now()) / 1000))
    setTimeLeft(remaining)   // called twice per second, same value on odd ticks
    if (remaining <= 0 && !timerEndedRef.current) {
      // ...
    }
  }, 500)  // <-- fires twice as fast as needed
```

The 500ms was likely added for accuracy at the exact 0-second boundary, but this can be achieved differently without double renders.

## Proposed Solutions

### Option A: 1000ms interval with boundary check (Recommended)
```ts
useEffect(() => {
  const interval = setInterval(() => {
    const remaining = Math.max(0, Math.round((endsAt - Date.now()) / 1000))
    setTimeLeft(remaining)
    if (remaining <= 0 && !timerEndedRef.current) {
      timerEndedRef.current = true
      clearInterval(interval)
      onTimerEnd()
    }
  }, 1000)
  return () => clearInterval(interval)
}, [endsAt, onTimerEnd])
```
- **Pros:** Half the renders, visually identical since display is seconds
- **Cons:** Could be up to 1s late at boundary (acceptable)
- **Effort:** XS

### Option B: Only call setTimeLeft when value changes
```ts
setTimeLeft(prev => prev !== remaining ? remaining : prev)
```
- **Pros:** Prevents render when value hasn't changed
- **Cons:** Still polling twice per second

## Recommended Action

Option A — change to 1000ms interval.

## Technical Details

- **Affected files:** `src/components/musabaqah/MusabaqahQuiz.tsx`
- **Affected lines:** 47

## Acceptance Criteria

- [ ] Timer fires once per second
- [ ] Timer still correctly fires `onTimerEnd` when time reaches 0
- [ ] Display shows correct countdown

## Work Log

- 2026-03-08: Identified during code review of Musabaqah feature
