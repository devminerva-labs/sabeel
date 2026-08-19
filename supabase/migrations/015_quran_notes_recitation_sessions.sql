-- ================================================================
-- Migration 015: Quran notes + year-round recitation streak sync
-- ================================================================
-- Zakat obligations are deliberately excluded — local-only by design
-- given financial sensitivity, see plans/sabeel-four-pillar-redesign.md.

-- 1. Quran notes — ayah-anchored, multiple notes per ayah allowed
--    (no UNIQUE constraint, matches the local Dexie table's shape)
CREATE TABLE IF NOT EXISTS quran_notes (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  surah_id    INTEGER NOT NULL,
  ayah_number INTEGER NOT NULL,
  text        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE quran_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own_quran_notes" ON quran_notes
  FOR ALL USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_quran_notes_user_ayah
  ON quran_notes(user_id, surah_id, ayah_number);

-- 2. Recitation sessions — one row per user per day, year-round
--    (independent of the Ramadan-scoped quran_progress table)
CREATE TABLE IF NOT EXISTS recitation_sessions (
  id      UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date    DATE NOT NULL,
  engaged BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (user_id, date)
);

ALTER TABLE recitation_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own_recitation_sessions" ON recitation_sessions
  FOR ALL USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_recitation_sessions_user
  ON recitation_sessions(user_id, date);
