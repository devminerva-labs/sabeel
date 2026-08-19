---
status: pending
priority: p1
issue_id: "010"
tags: [code-review, performance, musabaqah]
dependencies: []
---

# Bug 010: `submitAnswer` calls `supabase.auth.getUser()` for each of 30 questions

## Problem Statement

`submitAnswer` in `musabaqah.api.ts` calls `supabase.auth.getUser()` on every invocation. During a quiz, the player answers 30 questions, resulting in 30 separate auth network round trips. This adds latency to each answer submission and hammers the auth service unnecessarily during the most performance-sensitive part of the flow.

## Findings

**File:** `src/lib/api/musabaqah.api.ts:79`
```ts
export async function submitAnswer(...) {
  if (!supabase) return { error: new Error('No connection') }
  const { data: { user } } = await supabase.auth.getUser()  // called 30 times!
  if (!user) return { error: new Error('Not authenticated') }
  const { error } = await supabase.from('quiz_answers').upsert(...)
  return { error }
}
```

`supabase.auth.getUser()` makes a network request to validate the JWT each time (it's not purely local). For 30 questions, that's 30 sequential auth checks during the timed quiz, adding unnecessary latency to every answer.

## Proposed Solutions

### Option A: Accept `userId` as a parameter (Recommended)
```ts
export async function submitAnswer(
  sessionId: SessionId,
  userId: string,    // passed from component
  questionIdx: number,
  answer: 'A' | 'B' | 'C' | 'D',
  isCorrect: boolean,
) {
  if (!supabase) return { error: new Error('No connection') }
  const { error } = await supabase.from('quiz_answers').upsert(
    { session_id: sessionId, user_id: userId, question_idx: questionIdx, answer, is_correct: isCorrect },
    { onConflict: 'session_id,user_id,question_idx' },
  )
  return { error }
}
```

In the component, get `user.id` once via the existing `session` or auth hook, then pass it through.

- **Pros:** Eliminates 30 auth round trips, simpler function
- **Effort:** Small

### Option B: Use `supabase.auth.getSession()` (local, synchronous)
- `getSession()` reads from local storage without a network call
- **Pros:** No network call
- **Cons:** Less secure (doesn't re-validate token expiry)

## Recommended Action

Option A — pass `userId` as a parameter. The user is already authenticated at this point; re-checking on every answer is redundant.

## Technical Details

- **Affected files:** `src/lib/api/musabaqah.api.ts`, `src/components/musabaqah/MusabaqahQuiz.tsx`
- **Affected lines:** `musabaqah.api.ts:79`, `MusabaqahQuiz.tsx:60`

## Acceptance Criteria

- [ ] `submitAnswer` does not call `getUser()` internally
- [ ] User ID is passed once from component, used for all 30 submissions
- [ ] Answer submission still persists correctly to `quiz_answers`

## Work Log

- 2026-03-08: Identified during code review — 30x auth calls during quiz
