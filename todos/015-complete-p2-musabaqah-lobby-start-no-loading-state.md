---
status: pending
priority: p2
issue_id: "015"
tags: [code-review, ux, musabaqah]
dependencies: []
---

# Bug 015: Lobby "Start Quiz" button has no loading state — double-start possible

## Problem Statement

When the host clicks "Start Quiz", `handleStartQuiz` calls `startSession()` (a DB write) and then broadcasts `quiz_start`. The button has no disabled/loading state during this async operation. If the host taps it twice (network lag, slow device), two `startSession()` calls can fire, two broadcasts go out, and players may see the quiz start event twice — causing undefined behavior in the quiz/results flow.

## Findings

**File:** `src/components/musabaqah/MusabaqahLobby.tsx:84-94`
```tsx
{isHost && (
  <button
    onClick={onStart}
    disabled={!canStart}   // only disabled when not enough players, not during loading
    className="..."
  >
    {canStart ? 'Start Quiz' : `Waiting for players…`}
  </button>
)}
```

**File:** `src/hooks/useMusabaqah.ts:111-123`
```ts
const handleStartQuiz = useCallback(async () => {
  if (!sessionId || !channelRef.current) return
  // No loading guard — can be called multiple times
  await startSession(sessionId)
  channelRef.current.send({ type: 'broadcast', event: 'quiz_start', ... })
  setEndsAt(endsAtTs)
  setView('quiz')  // view changes after await, so multiple clicks before this can re-enter
}, [sessionId])
```

## Proposed Solutions

### Option A: Add loading state to lobby + ref guard in hook (Recommended)

In `MusabaqahLobby`:
```tsx
// Accept isStarting prop
<button
  onClick={onStart}
  disabled={!canStart || isStarting}
>
  {isStarting ? 'Starting…' : canStart ? 'Start Quiz' : `Waiting for players…`}
</button>
```

In `useMusabaqah`:
```ts
const startingRef = useRef(false)
const handleStartQuiz = useCallback(async () => {
  if (!sessionId || !channelRef.current || startingRef.current) return
  startingRef.current = true
  // ... rest of logic
  startingRef.current = false
}, [sessionId])
```

- **Pros:** Prevents double-start, gives clear feedback to host
- **Effort:** Small

## Technical Details

- **Affected files:** `src/components/musabaqah/MusabaqahLobby.tsx`, `src/hooks/useMusabaqah.ts`
- **Affected lines:** `MusabaqahLobby.tsx:84-94`, `useMusabaqah.ts:111-123`

## Acceptance Criteria

- [ ] "Start Quiz" button shows loading state after click
- [ ] Button is disabled while `startSession` is in-flight
- [ ] Double-clicking "Start Quiz" results in only one quiz start
- [ ] Other players see the quiz start exactly once

## Work Log

- 2026-03-08: Identified during code review — missing loading guard on start action
