---
status: pending
priority: p2
issue_id: "013"
tags: [code-review, correctness, musabaqah, race-condition]
dependencies: []
---

# Bug 013: `joinByCode` race condition allows exceeding max_players

## Problem Statement

The join flow reads the current member count and then inserts — a classic TOCTOU (time-of-check-time-of-use) race. Two players joining simultaneously can both read count=1 (with 1 slot remaining), both pass the capacity check, and both insert, resulting in 3 members for a 2-player game.

## Findings

**File:** `src/lib/api/musabaqah.api.ts:44-56`
```ts
// Check member count — NOT atomic with the insert below:
const { count } = await supabase
  .from('quiz_session_members')
  .select('*', { count: 'exact', head: true })
  .eq('session_id', session.id)
const cap = (session.max_players ?? 2) as number
if ((count ?? 0) >= cap) return { data: null, error: new Error(`This game is full`) }

// Two concurrent callers both reach here before either inserts:
const { error: joinError } = await supabase
  .from('quiz_session_members')
  .insert({ session_id: session.id, user_id: user.id, nickname })
```

## Proposed Solutions

### Option A: Database-level constraint (Recommended)
Add a DB constraint or trigger on `quiz_session_members` that enforces `count <= max_players` by checking against `quiz_sessions.max_players`. This makes the insert fail atomically if capacity is exceeded.

```sql
CREATE OR REPLACE FUNCTION check_session_capacity()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT COUNT(*) FROM quiz_session_members WHERE session_id = NEW.session_id)
     >= (SELECT max_players FROM quiz_sessions WHERE id = NEW.session_id) THEN
    RAISE EXCEPTION 'Session is full';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_session_capacity
  BEFORE INSERT ON quiz_session_members
  FOR EACH ROW EXECUTE FUNCTION check_session_capacity();
```

- **Pros:** Atomic, authoritative, handles all concurrent cases
- **Effort:** Medium (requires migration)

### Option B: Supabase RPC with row-level lock
Wrap the count-check and insert in a single RPC function using `SELECT ... FOR UPDATE` to lock the session row.
- **Effort:** Medium

### Option C: Handle insert error from unique/trigger constraint
Even without a trigger, handle a DB error on insert and return a user-friendly "game is full" message. At minimum this prevents data corruption even if it doesn't give immediate UX feedback.
- **Effort:** XS (defensive coding, not a true fix)

## Recommended Action

Option A for correctness + Option C as immediate defense while DB migration is prepared.

## Technical Details

- **Affected files:** `src/lib/api/musabaqah.api.ts`
- **Affected lines:** 44-56
- **Requires DB migration:** Yes (Option A/B)

## Acceptance Criteria

- [ ] Two simultaneous joins to a full game results in exactly one success
- [ ] The rejected join gets a clear error message
- [ ] No `quiz_session_members` rows exceed `quiz_sessions.max_players`

## Work Log

- 2026-03-08: Identified during code review — TOCTOU race in join flow
