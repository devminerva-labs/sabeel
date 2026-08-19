---
status: pending
priority: p1
issue_id: "006"
tags: [code-review, performance, musabaqah]
dependencies: []
---

# Bug 006: Questions array rebuilt on every 500ms timer tick

## Problem Statement

`MusabaqahQuiz` computes `allQuestions` and `questions` in the component body without memoization. The timer fires every 500ms, triggering a full re-render and rebuilding the questions array every half-second for the entire 3-minute quiz (360 times). Each rebuild runs `.find()` across the entire category question bank for each of 30 question IDs.

## Findings

**File:** `src/components/musabaqah/MusabaqahQuiz.tsx:29-33`

```ts
// Recomputed every 500ms render:
const allQuestions = QUESTIONS_BY_CATEGORY[session.category]
const questions = session.question_ids
  .map(id => allQuestions.find(q => q.id === id))
  .filter(Boolean) as typeof allQuestions
```

Every 500ms tick calls `setTimeLeft`, re-rendering the component and re-running 30 `.find()` calls across potentially 100+ questions per category. The questions never change during a quiz session.

## Proposed Solutions

### Option A: useMemo (Recommended)
```tsx
const questions = useMemo(() => {
  const allQuestions = QUESTIONS_BY_CATEGORY[session.category]
  return session.question_ids
    .map(id => allQuestions.find(q => q.id === id))
    .filter(Boolean) as typeof allQuestions
}, [session.question_ids, session.category])
```
- **Pros:** Minimal change, idiomatic React, questions computed once
- **Cons:** None
- **Effort:** Small
- **Risk:** None

### Option B: Lookup map
```tsx
const questions = useMemo(() => {
  const map = new Map(QUESTIONS_BY_CATEGORY[session.category].map(q => [q.id, q]))
  return session.question_ids.map(id => map.get(id)).filter(Boolean)
}, [session.question_ids, session.category])
```
- **Pros:** O(1) lookups instead of O(n) find per question
- **Effort:** Small

## Recommended Action

Use Option A — wrap with `useMemo`.

## Technical Details

- **Affected files:** `src/components/musabaqah/MusabaqahQuiz.tsx`
- **Affected lines:** 29-34

## Acceptance Criteria

- [ ] `questions` is computed only once when `session.question_ids` or `session.category` changes
- [ ] Timer ticks do not trigger question array rebuilds
- [ ] Quiz renders correctly with the memoized list

## Work Log

- 2026-03-08: Identified during code review of Musabaqah feature
