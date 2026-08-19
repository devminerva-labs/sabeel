---
status: pending
priority: p2
issue_id: "002"
tags: [code-review, auth, performance, supabase]
dependencies: ["001"]
---

# 002 · ensureProfile awaited on every auth event including TOKEN_REFRESHED

## Problem Statement

`ensureProfile` is called inside `onAuthStateChange` whenever `user` is non-null — including `TOKEN_REFRESHED` events which fire every hour. This causes an unnecessary DB upsert to `profiles` on every token refresh, adding latency to the auth handler and generating needless Supabase API calls.

Additionally, `ensureProfile` is **awaited** inside the async `onAuthStateChange` callback. Supabase's event system invokes callbacks synchronously and may not handle long-running async operations well. `setState` (the UI update) is called before `ensureProfile` resolves, but `syncLocalProgress` is also called in the same handler which has the same issue.

## Findings

`src/hooks/useAuth.ts:28-44`:
```ts
supabase.auth.onAuthStateChange(async (event, session) => {
  authStateFired = true
  const user = session?.user ?? null
  setState({ user, session, isLoading: false })  // ← good, immediate

  if (user) {
    await ensureProfile(user.id, user.email ?? '')  // ← called on TOKEN_REFRESHED too
    syncLocalProgress(user.id).catch(console.error)
    if (event === 'SIGNED_IN') { ... }
  }
})
```

Events that trigger this: `INITIAL_SESSION`, `SIGNED_IN`, `TOKEN_REFRESHED`, `USER_UPDATED`.

## Proposed Solutions

### Option A: Gate ensureProfile on SIGNED_IN and INITIAL_SESSION only (Recommended)

```ts
supabase.auth.onAuthStateChange(async (event, session) => {
  authStateFired = true
  const user = session?.user ?? null
  setState({ user, session, isLoading: false })

  if (user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
    ensureProfile(user.id, user.email ?? '').catch(console.error)  // don't await
    syncLocalProgress(user.id).catch(console.error)
    if (event === 'SIGNED_IN') {
      const today = new Date().toLocaleDateString('sv-SE')
      pullPrayerLogs(user.id, today).catch(console.error)
      pullAdhkarSessions(user.id, today).catch(console.error)
    }
  }
})
```

Note: Don't `await` `ensureProfile` — fire-and-forget with `.catch(console.error)`. The profile upsert is not blocking for UX.

**Pros:** Eliminates hourly DB writes; faster handler
**Cons:** Profile might not be created if INITIAL_SESSION fires on a brand-new user (should always have SIGNED_IN first though)

**Effort:** Small | **Risk:** Very low

## Acceptance Criteria

- [ ] `ensureProfile` is NOT called on `TOKEN_REFRESHED` events
- [ ] `ensureProfile` is called on first sign-in
- [ ] `onAuthStateChange` handler is non-blocking (no top-level await for DB calls)

## Work Log

- 2026-03-06: Identified via code review.
