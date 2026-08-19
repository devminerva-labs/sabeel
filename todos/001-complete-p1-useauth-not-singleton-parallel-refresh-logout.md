---
status: pending
priority: p1
issue_id: "001"
tags: [code-review, auth, security, ios-pwa, race-condition]
dependencies: []
---

# 001 · useAuth is not a singleton — parallel refreshSession() calls log users out

## Problem Statement

`useAuth()` is called in 5+ components (Layout, LoginPage, DashboardPage, PrayerPage, HalaqahPage). Each invocation creates its **own independent state**, its own **`onAuthStateChange` subscription**, and its own **`visibilitychange` event listener**.

On iOS PWA, the browser suspends JS timers when the app is backgrounded, so Supabase's internal auto-refresh timer misses its window while the app is in the background. When the user foregrounds the app:

1. ALL N instances of `handleVisibility` fire simultaneously
2. ALL N instances call `supabase.auth.getSession()` → token is expired → ALL call `supabase.auth.refreshSession()`
3. Supabase refresh tokens are **single-use** (OAuth 2.0 spec)
4. The first call succeeds and rotates the refresh token
5. The second call (same old refresh token) → Supabase returns `invalid_grant`
6. Supabase emits `SIGNED_OUT` to all subscriptions
7. Every `useAuth` instance sets `user: null` → user is logged out

This is the **primary cause** of the reported random logout bug.

## Findings

- `src/hooks/useAuth.ts:57-75` — `handleVisibility` defined per-hook-instance, registered as a separate `visibilitychange` listener per instance
- `src/components/Layout.tsx:17` — `const { isDark, setTheme } = useTheme(); const { user } = useAuth()`
- `src/pages/DashboardPage.tsx:41` — `const { prayedCount } = usePrayerLog(user?.id)` — useAuth called here
- `src/pages/PrayerPage.tsx:33` — `const { user } = useAuth()`
- `src/pages/HalaqahPage.tsx` — useAuth called
- `src/pages/LoginPage.tsx:7` — `const { signInWithGoogle } = useAuth()`

At any given time, 3-5 `visibilitychange` listeners are active simultaneously.

## Proposed Solutions

### Option A: React Context / AuthProvider (Recommended) — Effort: Medium

Create an `AuthContext` and `AuthProvider`. The provider holds a single instance of auth state and subscriptions. All `useAuth()` calls read from context.

```tsx
// src/contexts/AuthContext.tsx
const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(...)

  useEffect(() => {
    // ONE subscription, ONE visibilitychange listener
    // ...
  }, [])

  return <AuthContext.Provider value={{ ...state, signIn, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
```

Mount `<AuthProvider>` in `src/main.tsx` (or around the router). All components share the single instance.

**Pros:** Industry standard pattern; eliminates all duplicate listeners; single source of truth
**Cons:** Requires refactor of main.tsx and removal of hook-level effect

**Effort:** Medium | **Risk:** Low

---

### Option B: Module-level singleton with `useSyncExternalStore` — Effort: Medium

Lift the auth state and subscriptions to module scope (like `useTheme` already does for theme). Use `useSyncExternalStore` to subscribe components to the shared state.

```ts
// Module-level singletons
let authState: AuthState = { user: null, session: null, isLoading: true }
const listeners = new Set<() => void>()

function initAuth() {
  if (initialized) return
  initialized = true
  supabase?.auth.onAuthStateChange(...)
  document.addEventListener('visibilitychange', handleVisibility) // once, globally
}

export function useAuth() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return { ...state, signIn, signOut }
}
```

**Pros:** Zero React overhead; already used for `useTheme`; no Provider needed
**Cons:** Module-level state is harder to reset in tests; less "React-idiomatic"

**Effort:** Medium | **Risk:** Low

---

### Option C: Deduplicate with `useRef` guard — Effort: Small (partial fix)

Add a module-level `visibilityRefreshInProgress` flag to prevent parallel refreshSession() calls. Not a complete fix but stops the logout while the proper architecture is built.

```ts
let refreshInProgress = false

const handleVisibility = async () => {
  if (document.visibilityState !== 'visible') return
  if (refreshInProgress) return  // ← prevent parallel calls
  refreshInProgress = true
  try { ... } finally { refreshInProgress = false }
}
```

**Pros:** Quick fix for the logout bug
**Cons:** Still has multiple listeners; stale state across instances; doesn't fix root architecture

**Effort:** Small | **Risk:** Very low

## Recommended Action

Implement **Option A (AuthProvider)** — it is the standard pattern and fixes the root cause. As an immediate hotfix, apply **Option C** to stop the active user pain while the Provider refactor is prepared.

## Technical Details

**Affected files:**
- `src/hooks/useAuth.ts` — needs full refactor into context
- `src/main.tsx` — add `<AuthProvider>` wrap
- `src/components/Layout.tsx` — no change to call site needed
- All pages calling `useAuth()` — no change to call sites

**Root Supabase behavior:** Supabase JS v2 rotates refresh tokens on every use. Two concurrent `refreshSession()` calls with the same token will cause the second to fail with `invalid_grant`, which triggers `SIGNED_OUT`. This is documented Supabase behavior.

## Acceptance Criteria

- [ ] Only ONE `visibilitychange` listener exists in the entire app at any time
- [ ] Only ONE `onAuthStateChange` subscription exists at any time
- [ ] Opening the app after 1h of backgrounding does NOT log the user out
- [ ] All components reading `user`/`session` receive the same value
- [ ] TypeScript compiles cleanly (`npx tsc --noEmit`)

## Work Log

- 2026-03-06: Identified via code review. Root cause confirmed: parallel refreshSession() calls from multiple useAuth instances.

## Resources

- Supabase token refresh behavior: https://supabase.com/docs/reference/javascript/auth-refreshsession
- React Context pattern: https://react.dev/reference/react/createContext
