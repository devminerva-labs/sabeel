-- Raise the Musabaqah player cap from 4 to 10 (Faisal: more fun in a bigger
-- group). The join flow is already atomic (join_quiz_session, migration
-- 014, locks the session row with FOR UPDATE before checking capacity), so
-- raising the ceiling here doesn't reintroduce the old join race condition
-- — it just changes the number that constraint compares against.
ALTER TABLE quiz_sessions
  DROP CONSTRAINT IF EXISTS quiz_sessions_max_players_check;

ALTER TABLE quiz_sessions
  ADD CONSTRAINT quiz_sessions_max_players_check
    CHECK (max_players BETWEEN 1 AND 10);
