---
status: pending
priority: p1
issue_id: "011"
tags: [code-review, correctness, musabaqah, race-condition]
dependencies: []
---

# Bug 011: `fetchResults` called before last answer finishes persisting

## Problem Statement

When the timer reaches 0, `handleTimerEnd` immediately fetches results after broadcasting `quiz_end`. But `submitAnswer` is fire-and-forget (no `await`). If the user was answering the last question when the timer hit 0, that answer's DB write may still be in-flight when `getResults()` is called — causing the last answer to be missing from the score.

## Findings

**File:** `src/components/musabaqah/MusabaqahQuiz.tsx:59-60`
```ts
// Fire-and-forget — no await:
submitAnswer(session.id, currentIdx, answer, isCorrect)
```

**File:** `src/hooks/useMusabaqah.ts:126-131`
```ts
const handleTimerEnd = useCallback(async () => {
  if (channelRef.current) {
    channelRef.current.send({ type: 'broadcast', event: 'quiz_end', ... })
  }
  await fetchResults()   // <-- runs immediately, before last answer might be written
}, [fetchResults])
```

The sequence can be:
1. User answers Q30 at T=179.9s
2. `submitAnswer` fires async (not awaited)
3. Timer hits 0 at T=180s
4. `fetchResults` called immediately
5. DB returns score missing Q30 (still writing)

## Proposed Solutions

### Option A: Add a small delay before fetching results (Recommended)
```ts
const handleTimerEnd = useCallback(async () => {
  if (channelRef.current) {
    channelRef.current.send({ type: 'broadcast', event: 'quiz_end', ... })
  }
  await new Promise(r => setTimeout(r, 1500))  // wait for in-flight answers
  await fetchResults()
}, [fetchResults])
```
- **Pros:** Simple, covers typical network latency
- **Cons:** Adds 1.5s delay to results display (barely noticeable)
- **Effort:** XS

### Option B: Track pending answer promises in a ref, await before fetching
```ts
const pendingAnswersRef = useRef<Promise<unknown>[]>([])
// In handleAnswer: pendingAnswersRef.current.push(submitAnswer(...))
// In handleTimerEnd: await Promise.allSettled(pendingAnswersRef.current)
```
- **Pros:** Exact — waits for exactly the in-flight answers
- **Effort:** Small

### Option C: Server-side: DB function ignores answers after `ends_at`
- The `get_quiz_results` RPC could filter by `created_at <= ended_at`
- **Pros:** Authoritative on server
- **Effort:** Medium (DB change)

## Recommended Action

Option A (quick fix) + Option B (proper fix). Ship A now, B in follow-up.

## Technical Details

- **Affected files:** `src/hooks/useMusabaqah.ts`, `src/components/musabaqah/MusabaqahQuiz.tsx`
- **Affected lines:** `useMusabaqah.ts:126-131`, `MusabaqahQuiz.tsx:59-60`

## Acceptance Criteria

- [ ] Last-second answers are included in results
- [ ] Results display appears within 2s of timer ending
- [ ] Score is accurate for all 30 questions

## Work Log

- 2026-03-08: Identified during code review — last-answer race condition
