---
status: pending
priority: p2
issue_id: "014"
tags: [code-review, correctness, musabaqah]
dependencies: []
---

# Bug 014: Double answer submission possible via rapid taps (state async lag)

## Problem Statement

`handleAnswer` uses `if (selectedAnswer || !currentQuestion) return` to guard against double submissions. However, `selectedAnswer` is React state — its update is asynchronous. If a user taps two answer buttons in rapid succession (especially on a slow device), both taps can read `selectedAnswer === null` from the closure before the first `setSelectedAnswer(answer)` re-render propagates. This submits two answers for the same question and could corrupt the score.

## Findings

**File:** `src/components/musabaqah/MusabaqahQuiz.tsx:51-53`
```ts
async function handleAnswer(answer: 'A' | 'B' | 'C' | 'D') {
  if (selectedAnswer || !currentQuestion) return   // state-based guard — async!
  ...
  setSelectedAnswer(answer)
```

The `disabled={!!selectedAnswer}` on buttons helps for UI, but doesn't protect against rapid programmatic or touch events that fire before re-render.

## Proposed Solutions

### Option A: Use a ref as an instant guard (Recommended)
```ts
const answerLockedRef = useRef(false)

async function handleAnswer(answer: 'A' | 'B' | 'C' | 'D') {
  if (answerLockedRef.current || !currentQuestion) return
  answerLockedRef.current = true   // synchronous, instant

  const isCorrect = answer === currentQuestion.correct
  setSelectedAnswer(answer)
  setShowFeedback(true)
  if (isCorrect) setScore(s => s + 1)
  submitAnswer(session.id, currentIdx, answer, isCorrect)

  setTimeout(() => {
    setShowFeedback(false)
    setSelectedAnswer(null)
    answerLockedRef.current = false  // unlock for next question
    if (currentIdx + 1 >= totalQuestions) {
      setPlayerDone(true)
    } else {
      setCurrentIdx(i => i + 1)
    }
  }, 1500)
}
```

- **Pros:** Synchronous guard, no double submissions possible
- **Effort:** Small

## Technical Details

- **Affected files:** `src/components/musabaqah/MusabaqahQuiz.tsx`
- **Affected lines:** 51-72

## Acceptance Criteria

- [ ] Rapid double-taps on answer buttons submit only one answer
- [ ] Lock clears correctly between questions
- [ ] Score remains accurate across all 30 questions

## Work Log

- 2026-03-08: Identified during code review
