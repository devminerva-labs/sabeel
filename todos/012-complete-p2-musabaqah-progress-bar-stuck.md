---
status: pending
priority: p2
issue_id: "012"
tags: [code-review, ux, musabaqah]
dependencies: []
---

# Bug 012: Progress bar shows 0% on first question and never reaches 100%

## Problem Statement

The progress bar width formula uses `currentIdx / totalQuestions * 100`. At Q1 (index 0), it shows 0%. At the last question Q30 (index 29), it shows 96.7%. The bar never reaches 100% during the quiz. This makes the progress indicator feel broken.

## Findings

**File:** `src/components/musabaqah/MusabaqahQuiz.tsx:124`
```tsx
<div
  className="h-full bg-primary rounded-full transition-all duration-300"
  style={{ width: `${((currentIdx) / totalQuestions) * 100}%` }}
/>
```

- Q1 (idx=0): 0/30 = 0%
- Q15 (idx=14): 14/30 = 46.7%
- Q30 (idx=29): 29/30 = 96.7%
- After completing all 30: switches to `playerDone` screen, never shows 100%

## Proposed Solutions

### Option A: Use `currentIdx + 1` (Recommended)
```tsx
style={{ width: `${((currentIdx + 1) / totalQuestions) * 100}%` }}
```
- Q1 shows 3.3%, Q30 shows 100%
- **Pros:** Simple, progress reflects "current question number"
- **Effort:** XS

### Option B: Advance after answer
```tsx
style={{ width: `${((currentIdx + (selectedAnswer ? 1 : 0)) / totalQuestions) * 100}%` }}
```
- Advances bar only after answering
- **Pros:** Shows completion state after each answer
- **Effort:** XS

## Recommended Action

Option A — `currentIdx + 1` is the most intuitive.

## Technical Details

- **Affected files:** `src/components/musabaqah/MusabaqahQuiz.tsx`
- **Affected lines:** 124

## Acceptance Criteria

- [ ] Progress bar shows non-zero width on first question
- [ ] Progress bar reaches 100% on the final question
- [ ] Bar advances smoothly through all 30 questions

## Work Log

- 2026-03-08: Identified during code review
