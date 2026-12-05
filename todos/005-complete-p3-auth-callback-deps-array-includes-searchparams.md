---
status: pending
priority: p3
issue_id: "005"
tags: [code-review, auth, quality]
dependencies: []
---

# 005 · AuthCallbackPage useEffect dep array includes searchParams — re-run risk

## Problem Statement

`src/pages/AuthCallbackPage.tsx:115` — the `useEffect` has `[navigate, searchParams]` in its dependency array. `processedRef.current = true` prevents re-processing, but if `searchParams` were to change (e.g., the router updates params), the effect would re-run, hit `processedRef.current = true` and return immediately — that's fine. But this is fragile: the `processedRef` guard is doing the work that the dependency array should prevent.

The more correct approach: the callback URL is only ever visited once. The effect should run only on mount (`[]`), making the `processedRef` guard unnecessary for the Strict Mode case.

The `searchParams` dependency is also causing a React hooks lint warning because it's not actually used in a way that should cause re-runs.

## Findings

`src/pages/AuthCallbackPage.tsx:14-115`:
```ts
useEffect(() => {
  if (processedRef.current) return  // ← guard doing dep array's job
  processedRef.current = true
  // ...
}, [navigate, searchParams])  // ← searchParams here causes lint/logic mismatch
```

`navigate` is stable (React Router guarantees this). `searchParams` changes when query params change — which shouldn't happen on an auth callback page, but is technically possible.

## Proposed Solutions

### Option A: Use empty dep array with processedRef for Strict Mode

```ts
useEffect(() => {
  if (processedRef.current) return
  processedRef.current = true
  // ...use searchParams from the outer closure — it won't change on this page
}, [])  // eslint-disable-line react-hooks/exhaustive-deps
```

**Pros:** Intent is clearer; removes unnecessary re-run risk
**Cons:** ESLint disable comment needed

**Effort:** Tiny | **Risk:** Very low

## Acceptance Criteria

- [ ] AuthCallbackPage effect runs exactly once on mount
- [ ] OAuth and magic link flows still redirect correctly

## Work Log

- 2026-03-06: Identified via code review.
