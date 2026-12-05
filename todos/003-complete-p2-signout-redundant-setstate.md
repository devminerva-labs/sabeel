---
status: pending
priority: p2
issue_id: "003"
tags: [code-review, auth, quality]
dependencies: ["001"]
---

# 003 · signOut() manually calls setState after apiSignOut — redundant with onAuthStateChange

## Problem Statement

`signOut()` in `useAuth` calls `apiSignOut()` (which calls `supabase.auth.signOut()`), then immediately calls `setState({ user: null, session: null, isLoading: false })`. But `supabase.auth.signOut()` triggers `onAuthStateChange(SIGNED_OUT)` which ALSO calls `setState({ user: null, session: null, isLoading: false })`.

This results in two identical setState calls back-to-back, causing a double re-render. Worse, if `apiSignOut()` fails or is slow, the manual setState fires with stale data before the event confirms the state.

## Findings

`src/hooks/useAuth.ts:104-107`:
```ts
async function signOut() {
  await apiSignOut()
  setState({ user: null, session: null, isLoading: false })  // ← redundant
}
```

`onAuthStateChange` at line 28-44 also sets state to null on SIGNED_OUT.

## Proposed Solutions

### Option A: Remove the redundant setState from signOut

```ts
async function signOut() {
  await apiSignOut()
  // onAuthStateChange(SIGNED_OUT) will update state
}
```

**Pros:** Single source of truth for auth state; one less re-render
**Cons:** Tiny delay between signOut() returning and state updating (one event loop tick)

**Effort:** Tiny | **Risk:** Very low

### Option B: Keep redundant call but add optimistic update comment

Document why the redundant call exists (e.g., immediate UI feedback). But this is not necessary — the event fires synchronously in the same call stack in most Supabase implementations.

**Effort:** Tiny | **Risk:** None

## Acceptance Criteria

- [ ] `signOut()` does not manually call setState
- [ ] UI still clears the user avatar immediately on sign out

## Work Log

- 2026-03-06: Identified via code review.
