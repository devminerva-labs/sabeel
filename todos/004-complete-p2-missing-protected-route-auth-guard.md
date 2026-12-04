---
status: complete
priority: p2
issue_id: "004"
tags: [code-review, auth, security, routing]
dependencies: ["001"]
---

# 004 · No ProtectedRoute guard — /app/* routes accessible without authentication

## Problem Statement

The router (`src/router.tsx`) has no authentication guards. Any user (including unauthenticated) can navigate directly to `/app`, `/app/halaqah`, `/app/settings`, etc. While most features work offline without an account (by design for the Quran/Prayer/Adhkar features), the Halaqah feature requires auth and currently fails silently when accessed unauthenticated.

More importantly, there is no redirect from `/app/*` to `/login` if a user's session expires mid-session. After the logout bug (#001) fires, the user stays on the page they were on but with `user: null`, seeing an inconsistent state (avatar disappears, Halaqah shows nothing, etc.) rather than being redirected to login.

## Findings

`src/router.tsx:71-181` — All `/app/*` routes render directly with no auth check.

`src/components/Layout.tsx:17` — `const { user } = useAuth()` — Layout uses user for the avatar but does not redirect if `user` is null.

`src/pages/HalaqahPage.tsx` — Uses `useHalaqah(user?.id)` — returns empty state when user is null rather than prompting to sign in.

## Proposed Solutions

### Option A: Soft guard in Layout (Recommended for this app) — Effort: Small

Since most features work without auth, don't hard-redirect. Instead, show a "Sign in" prompt in pages that require auth (Halaqah). Add a soft banner or redirect only for auth-required pages.

For the logout-after-session-expiry UX problem: add a handler in Layout that shows a "You've been signed out" toast / redirects if `user` transitions from non-null to null while on an auth-required page.

### Option B: ProtectedRoute wrapper — Effort: Small

```tsx
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  if (isLoading) return <div className="p-8 text-center">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}
```

Wrap only auth-required routes (Halaqah, Settings) — not Quran/Prayer/Adhkar which work offline.

**Effort:** Small | **Risk:** Low (must ensure isLoading is handled to prevent redirect flash)

## Acceptance Criteria

- [x] Halaqah page prompts sign-in (or redirects) when user is unauthenticated
- [x] After session expiry (logout event), user sees a meaningful message rather than a broken UI
- [x] Quran, Prayer, Adhkar pages still work without authentication

## Work Log

- 2026-03-06: Identified via code review.
- 2026-12-04: `HalaqahPage.tsx` already guards on `user` and renders `NotLoggedIn`
  (criterion 1 was resolved by other work since this todo was filed). Added the
  remaining piece in `src/components/Layout.tsx`: tracks the previous user id
  and shows a dismissible "You've been signed out" banner (auto-clears after
  6s) whenever `user` transitions from signed-in to signed-out while anywhere
  under `/app/*`, instead of silently falling back to each page's logged-out
  state with no explanation. Chose Option A (soft guard, no hard redirect) —
  Quran/Prayer/Adhkar still render fully logged-out, matching criterion 3.
  `tsc -b` clean, 47/47 tests pass.
