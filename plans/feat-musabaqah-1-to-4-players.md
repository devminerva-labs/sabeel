# feat: Musabaqah — Variable Player Count (1–4 players)

## Overview

Expand the Musabaqah quiz session from a fixed 2-player format to support **1, 2, 3, or 4 players**, including a **solo mode** where a single player takes the quiz without an invite code or lobby. The host selects the player count at session creation; the app enforces the cap at join time and adapts all UI accordingly.

---

## Problem Statement

The current Musabaqah feature hard-codes a 2-player maximum at every layer:

- `joinByCode` rejects a 3rd player with a hardcoded `>= 2` cap
- The lobby UI shows `Players ({members.length}/2)` and `canStart = members.length === 2`
- The results page assumes exactly one opponent (`scores.find(s => !s.isMe)`)
- Solo play is impossible

---

## Proposed Solution

1. **Add `max_players` to `quiz_sessions`** — migration `013_musabaqah_max_players.sql`
2. **Parameterize the player cap** — `createSession` accepts `maxPlayers`, `joinByCode` reads it from the session row
3. **Solo fast-path** — `max_players=1` skips the lobby and jumps straight to quiz via `handleStartQuiz`
4. **Generalize results** — replace two hardcoded cards with a ranked `scores.map()` loop
5. **Update the lobby** — slot-based rendering, flexible `canStart`

---

## Technical Approach

### Layer 1: Database (`supabase/migrations/013_musabaqah_max_players.sql`)

```sql
-- Add max_players with a CHECK constraint
ALTER TABLE quiz_sessions
  ADD COLUMN max_players smallint NOT NULL DEFAULT 2
    CHECK (max_players BETWEEN 1 AND 4);

-- Also harden the delete RPC to host-only (prevents any member from deleting)
CREATE OR REPLACE FUNCTION delete_quiz_session(p_session_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM quiz_sessions
  WHERE id = p_session_id
    AND host_id = auth.uid();   -- host-only guard
END;
$$;
```

No other schema changes needed. All RLS policies, `is_quiz_member`, and `get_quiz_results` are already player-count-agnostic.

---

### Layer 2: Types (`src/types/musabaqah.ts`)

```typescript
export interface QuizSession {
  id: SessionId
  invite_code: string
  category: QuizCategory
  status: 'lobby' | 'active' | 'finished'
  host_id: string
  question_ids: string[]
  max_players: 1 | 2 | 3 | 4   // NEW
}

// Rename 'opponent' → 'other' to be accurate for 3-4 player games.
// No QuizOutcome wrapper needed — winnerNickname is derived inline in MusabaqahResults.
export type QuizWinner = 'me' | 'other' | 'draw'

// QuizEvent stays the same — no new events needed
```

> **Note:** Supabase returns `max_players` as `number`, not the literal union. Cast at the query return site in `useMusabaqah.ts`: `return data as QuizSession`.

---

### Layer 3: API (`src/lib/api/musabaqah.api.ts`)

**`createSession`** — add `maxPlayers` param and pass to INSERT:

```typescript
export async function createSession(
  category: QuizCategory,
  questionIds: string[],
  nickname: string,
  maxPlayers: 1 | 2 | 3 | 4 = 2,
) {
  const { data } = await supabase
    .from('quiz_sessions')
    .insert({ category, question_ids: questionIds, max_players: maxPlayers })
    .select()
    .single()
  return data
}
```

**`joinByCode`** — read cap from the session row instead of hardcoded `2`:

```typescript
// BEFORE (line 49):
if ((count ?? 0) >= 2) return { data: null, error: new Error('This game already has 2 players') }

// AFTER:
const sessionMaxPlayers = (session.max_players ?? 2) as number
if ((count ?? 0) >= sessionMaxPlayers)
  return { data: null, error: new Error(`This game is full (${sessionMaxPlayers} players max)`) }
```

---

### Layer 4: Hook (`src/hooks/useMusabaqah.ts`)

**Cast session to `QuizSession` at the query return site:**

```typescript
const { data: session } = useQuery({
  queryKey: ['musabaqah-session', sessionId],
  queryFn: async () => {
    if (!supabase || !sessionId) return null
    const { data } = await supabase
      .from('quiz_sessions')
      .select('*')
      .eq('id', sessionId)
      .single()
    return data as QuizSession | null   // cast here so max_players is typed correctly
  },
  enabled: !!sessionId,
  staleTime: 30_000,
})
```

**Guard the `fetchResults` function** — move deduplication here so both the timer path and the broadcast-receive path are covered by a single guard. Reset on dismiss:

```typescript
const hasEndedRef = useRef(false)

const fetchResults = useCallback(async () => {
  if (hasEndedRef.current) return   // guard here, not in handleTimerEnd
  hasEndedRef.current = true
  if (!sessionId || !user) return
  const { data } = await getResults(sessionId)
  if (!data) return
  const mapped: PlayerScore[] = data.map((row) => ({
    userId: row.user_id,
    nickname: row.nickname,
    score: Number(row.score),
    isMe: row.user_id === user.id,
  }))
  setScores(mapped)
  setView('results')
}, [sessionId, user?.id]) // eslint-disable-line react-hooks/exhaustive-deps
```

**`handleTimerEnd`** — simplified, no guard needed here since `fetchResults` guards itself:

```typescript
const handleTimerEnd = useCallback(async () => {
  // For multiplayer: broadcast quiz_end for the other player(s), then fetch locally
  if (channelRef.current) {
    channelRef.current.send({ type: 'broadcast', event: 'quiz_end', payload: { endedAt: Date.now() } })
  }
  await fetchResults()
}, [fetchResults])
```

**`handleStartQuiz`** — inline solo branch, no new function:

```typescript
const handleStartQuiz = useCallback(async () => {
  if (!sessionId) return
  const now = Date.now()
  const endsAtTs = now + 180_000
  await startSession(sessionId)

  // Solo: skip broadcast, go straight to quiz
  if (session?.max_players === 1) {
    setEndsAt(endsAtTs)
    setView('quiz')
    return
  }

  if (!channelRef.current) return
  channelRef.current.send({
    type: 'broadcast',
    event: 'quiz_start',
    payload: { startedAt: now, endsAt: endsAtTs },
  })
  setEndsAt(endsAtTs)
  setView('quiz')
}, [sessionId, session?.max_players])
```

**Channel `useEffect`** — guard correctly with `session === undefined` check to handle the React Query loading state before branching on `max_players`:

```typescript
useEffect(() => {
  if (!supabase || !sessionId || !user) return
  if (session === undefined) return          // still loading — wait
  if (session?.max_players === 1) return     // solo — no channel needed
  if (channelRef.current) return             // already subscribed

  const ch = supabase.channel(`musabaqah:${sessionId}`, { ... })
  // ... rest of channel setup
}, [sessionId, user?.id, session?.max_players])
```

**`handleSessionCreated`** — skip lobby for solo by auto-starting:

```typescript
const handleSessionCreated = useCallback((id: SessionId, maxPlayers: 1 | 2 | 3 | 4) => {
  setSessionId(id)
  if (maxPlayers === 1) {
    // Solo: go straight to quiz — lobby skipped entirely
    // handleStartQuiz will fire after sessionId triggers the query + re-render
    // Use a small defer so session query has time to populate
    setTimeout(() => handleStartQuiz(), 0)
    return
  }
  setView('lobby')
}, [handleStartQuiz])
```

> **Alternative (simpler):** Pass `maxPlayers` directly to `handleStartQuiz` to avoid the timeout and query dependency. See implementation notes below.

**`handleDismissResults`** — host-only delete + reset `hasEndedRef`:

```typescript
const handleDismissResults = useCallback(async () => {
  if (sessionId && isHost) {
    await deleteSession(sessionId)
    qc.removeQueries({ queryKey: ['musabaqah-session', sessionId] })
  }
  hasEndedRef.current = false   // CRITICAL: reset for next game
  setSessionId(null)
  setScores(null)
  setMembers([])
  setEndsAt(null)
  setView('landing')
}, [sessionId, isHost, qc])
```

> **Implementation note on solo start timing:** The `handleSessionCreated` → `handleStartQuiz` flow has a timing dependency on `session` being loaded. The cleanest approach is to pass `maxPlayers` and `endsAt` directly to the start handler rather than reading from `session`. Alternatively, the page can call `createSession`, then immediately call `startSession` + set state for solo before navigating — keeping the hook unaware of solo branching.

---

### Layer 5: Lobby (`src/components/musabaqah/MusabaqahLobby.tsx`)

Solo sessions never reach this component (lobby is skipped). This component only renders for `max_players >= 2`.

**`canStart` condition:**

```typescript
// Allow start with 2+ players even if not all slots are filled
const canStart = isHost && members.length >= 2
```

**Slot-based rendering** — `max_players` total slots, empty ones pulse:

```tsx
{/* Filled slots */}
{members.map(m => (
  <li key={m.userId} className="flex items-center gap-2">
    <span className="w-2 h-2 rounded-full bg-green-500" />
    <span className="text-sm font-medium">{m.nickname}</span>
    {m.userId === session.host_id && (
      <span className="text-xs text-muted-foreground">(host)</span>
    )}
  </li>
))}

{/* Empty slots */}
{Array.from({ length: session.max_players - members.length }).map((_, i) => (
  <li key={`empty-${i}`} className="flex items-center gap-2">
    <span className="w-2 h-2 rounded-full bg-muted animate-pulse" />
    <span className="text-sm text-muted-foreground italic">Waiting for player...</span>
  </li>
))}
```

**Player count display:** `Players ({members.length}/{session.max_players})`

**Start button — two labels only (enabled/disabled):**

```typescript
// Simple: enabled when canStart, disabled otherwise
{canStart ? 'Start Quiz' : `Waiting for players… (${members.length}/${session.max_players})`}
```

**Copy fixes:** "opponent" → "players" everywhere in this file.

---

### Layer 6: Results (`src/components/musabaqah/MusabaqahResults.tsx`)

Replace hardcoded two-card layout with a ranked loop. Update `QuizWinner` references from `'opponent'` to `'other'`.

**Winner determination:**

```typescript
const ranked = [...scores].sort((a, b) => b.score - a.score)
const topScore = ranked[0]?.score ?? 0
const topPlayers = ranked.filter(s => s.score === topScore)
const isDraw = topPlayers.length > 1
const iWon = topPlayers.some(s => s.isMe)
const winnerNickname = isDraw ? null : (topPlayers[0]?.nickname ?? null)

const winner: QuizWinner = iWon ? (isDraw ? 'draw' : 'me') : 'other'

const winnerLine =
  winner === 'me'   ? 'You won! 🏆' :
  winner === 'other' ? `${winnerNickname} wins!` :
  "It's a tie — Mashallah! 🤝"
```

**Grid — two cases, no special 3-column case (too narrow on mobile):**

```typescript
const gridClass = scores.length === 1 ? 'flex justify-center' : 'grid grid-cols-2 gap-3'
```

For 3 players: two cards on the first row, one centered on the second — this happens naturally with `grid-cols-2` wrapping. No special case needed.

**Score cards rendered in a loop:**

```tsx
<div className={gridClass}>
  {ranked.map((s, i) => (
    <div
      key={s.userId}
      className={`rounded-xl border p-4 text-center ${
        s.userId === topPlayers[0]?.userId && !isDraw
          ? 'border-amber-300 dark:border-amber-700'
          : s.isMe
          ? 'border-primary'
          : 'border-border'
      }`}
    >
      <p className="text-xs text-muted-foreground mb-1">
        {i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'} {s.isMe ? 'You' : s.nickname}
      </p>
      <p className="text-3xl font-bold">{s.score}</p>
      <p className="text-xs text-muted-foreground">/ {totalQuestions}</p>
    </div>
  ))}
</div>
```

---

### Layer 7: Page (`src/pages/MusabaqahPage.tsx`)

**Player count picker** — added to the create form, above the Start button:

```tsx
<div className="flex gap-2">
  {([1, 2, 3, 4] as const).map(n => (
    <button
      key={n}
      onClick={() => setMaxPlayers(n)}
      className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
        maxPlayers === n
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border bg-background text-muted-foreground'
      }`}
    >
      {n === 1 ? 'Solo' : `${n}P`}
    </button>
  ))}
</div>
```

Solo (n=1) hides the invite code section. The create flow passes `maxPlayers` to `createSession` and to `handleSessionCreated`.

**Copy updates:** "a friend" → "friends", "Both players" → "All players".

---

## Files to Modify

| File | Change |
|------|--------|
| `supabase/migrations/013_musabaqah_max_players.sql` | NEW — `max_players` column + hardened `delete_quiz_session` RPC |
| `src/types/musabaqah.ts` | Add `max_players` to `QuizSession`; rename `'opponent'` → `'other'` in `QuizWinner` |
| `src/lib/api/musabaqah.api.ts` | `createSession` takes `maxPlayers`; `joinByCode` reads cap from session row |
| `src/hooks/useMusabaqah.ts` | Guard in `fetchResults`; reset `hasEndedRef` on dismiss; inline solo branch in `handleStartQuiz`; channel `useEffect` guard; solo auto-start in `handleSessionCreated` |
| `src/components/musabaqah/MusabaqahLobby.tsx` | Slot-based rendering; `canStart >= 2`; copy fixes |
| `src/components/musabaqah/MusabaqahResults.tsx` | Ranked loop; 2-case grid; `'opponent'` → `'other'` references |
| `src/pages/MusabaqahPage.tsx` | Player count picker; pass `maxPlayers` through; copy updates |

---

## Acceptance Criteria

### Solo mode (`max_players = 1`)
- [ ] User can select "Solo" on the create form
- [ ] Solo sessions skip the lobby and go directly to quiz
- [ ] No Realtime channel is subscribed for solo sessions
- [ ] No invite code is shown for solo sessions
- [ ] Results page shows a single centered card with score and accuracy

### 2-player mode (existing)
- [ ] All existing 2-player behavior is preserved
- [ ] The "one player finishing ends both" bug fix is intact
- [ ] Player count displays as `1/2`, `2/2`

### 3–4 player mode
- [ ] Host can create a 3 or 4 player session
- [ ] A 5th join attempt is rejected with a clear error
- [ ] Lobby shows correct filled/empty slots for `max_players`
- [ ] Host can start with 2+ players even if not all slots are filled
- [ ] Results shows all players ranked by score with rank medals
- [ ] Winner/draw determined from all players, not just first two
- [ ] `fetchResults` is called exactly once per client regardless of how many `quiz_end` events arrive

### Cross-cutting
- [ ] `max_players` is stored on the session and readable by all members
- [ ] Only the host can delete the session (enforced in both SQL and client)
- [ ] `hasEndedRef` resets between games — second game's timer fires correctly
- [ ] All "opponent" copy updated to "players"

---

## Edge Cases

- **Host closes tab instead of dismissing** — session remains in DB but is inaccessible; acceptable (no orphan cleanup in scope)
- **Player joins a full session** — rejected with `"This game is full (N players max)"`
- **Player finishes questions early** — sees waiting screen (already fixed); timer runs to end for all
- **3 players tie for first** — winner line shows `"It's a tie — Mashallah! 🤝"`
- **Solo player dismisses** — `deleteSession` fires (host === only player), clean return to landing

---

## Out of Scope

- Lobby expiry timer
- `realtime: { worker: true }` Supabase client config
- Presence leave toast notifications
- Discriminated union state machine refactor

---

## References

- Types: `src/types/musabaqah.ts:17-38`
- Player cap: `src/lib/api/musabaqah.api.ts:49`
- Lobby `canStart`: `src/components/musabaqah/MusabaqahLobby.tsx:30`
- Results opponent assumption: `src/components/musabaqah/MusabaqahResults.tsx:11`
- Timer broadcast: `src/hooks/useMusabaqah.ts:119-123`
- DB schema: `supabase/migrations/012_musabaqah.sql`
