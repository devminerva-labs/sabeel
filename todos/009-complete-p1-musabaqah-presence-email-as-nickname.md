---
status: pending
priority: p1
issue_id: "009"
tags: [code-review, correctness, musabaqah, security, pii]
dependencies: []
---

# Bug 009: Presence tracks user.email as nickname (PII leak + wrong name in lobby)

## Problem Statement

When joining a multiplayer Supabase Realtime channel, the hook tracks `user.email` as the nickname. This means:
1. All players in the lobby see each other's **email addresses** instead of their chosen nicknames.
2. The nickname the player typed during session creation/join is ignored for the lobby display.
3. This is a **PII leak** — emails are shared via presence to all channel participants.

## Findings

**File:** `src/hooks/useMusabaqah.ts:71`
```ts
await ch.track({ user_id: user.id, nickname: user.email ?? 'Player' })
```

The `nickname` stored in `quiz_session_members` (the one the user chose) is never passed to the channel subscription. The presence sync handler maps `entries[0]!.nickname` which reads from the tracked data — which is the email.

**File:** `src/hooks/useMusabaqah.ts:52-59`
```ts
ch.on('presence', { event: 'sync' }, () => {
  const state = ch.presenceState<{ user_id: string; nickname: string }>()
  const list = Object.values(state)
    .map(entries => ({
      userId: entries[0]!.user_id,
      nickname: entries[0]!.nickname,  // <-- this is the email
    }))
  setMembers(list)
})
```

## Proposed Solutions

### Option A: Pass nickname through to `handleSessionCreated` / `handleSessionJoined` and store in ref (Recommended)

Store the user-chosen nickname in a ref in `useMusabaqah` and use it in `ch.track()`:

```ts
const nicknameRef = useRef<string>('Player')

// In handleSessionCreated/handleSessionJoined, accept nickname param:
const handleSessionCreated = useCallback(async (id: SessionId, maxPlayers: 1|2|3|4, nickname: string) => {
  nicknameRef.current = nickname
  ...
}, [])

// In channel subscription:
await ch.track({ user_id: user.id, nickname: nicknameRef.current })
```

- **Pros:** Uses actual chosen nickname, no PII in presence channel
- **Effort:** Small

### Option B: Fetch nickname from DB after joining
- Query `quiz_session_members` for the current user's nickname after joining
- **Pros:** Source of truth from DB
- **Cons:** Extra DB call, async timing issue before channel subscribe
- **Effort:** Medium

## Recommended Action

Option A — pass nickname through the call chain and store in a ref.

## Technical Details

- **Affected files:** `src/hooks/useMusabaqah.ts`, `src/pages/MusabaqahPage.tsx`
- **Affected lines:** `useMusabaqah.ts:71`, `MusabaqahPage.tsx:86,103`

## Acceptance Criteria

- [ ] Lobby shows player's chosen nickname (not email)
- [ ] No email addresses transmitted over Supabase presence channel
- [ ] Works for both host (session creator) and joiners

## Work Log

- 2026-03-08: Identified during code review — PII leak via Realtime presence
