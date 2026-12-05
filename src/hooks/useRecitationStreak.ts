import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useMemo } from 'react'
import { db } from '@/lib/db'
import { computeStreak } from '@/lib/salah-streak'
import { syncRecitationSession, pullRecitationSessions } from '@/lib/api/recitation-sessions.api'

function todayISO(): string {
  return new Date().toLocaleDateString('sv-SE')
}

const LOOKBACK_DAYS = 400

/**
 * Year-round Quran habit tracking, independent of the Ramadan-scoped
 * juz/surah completion grid. Writes are driven by the same reader-
 * completion event that already drives `quranProgress` (see
 * `handleStartReading` in QuranPage) — not a separate manual action —
 * so there's one definition of "you engaged with the Quran today".
 */
export function useRecitationStreak(userId?: string | null) {
  const cutoff = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() - LOOKBACK_DAYS)
    return d.toLocaleDateString('sv-SE')
  }, [])

  const records = useLiveQuery(
    () => db.recitationSessions.where('date').aboveOrEqual(cutoff).toArray(),
    [cutoff],
    [],
  )

  useEffect(() => {
    if (userId) {
      pullRecitationSessions(userId, cutoff).catch(console.error)
    }
  }, [userId, cutoff])

  const engagedDates = useMemo(
    () => new Set(records.filter((r) => r.engaged).map((r) => r.date)),
    [records],
  )

  const streak = useMemo(
    () => computeStreak(todayISO(), (d) => engagedDates.has(d)),
    [engagedDates],
  )

  const markEngagedToday = useCallback(async () => {
    const date = todayISO()
    const existing = await db.recitationSessions.where('date').equals(date).first()
    if (existing) {
      if (!existing.engaged && existing.id) {
        await db.recitationSessions.update(existing.id, { engaged: true })
      }
    } else {
      await db.recitationSessions.add({ date, engaged: true })
    }
    if (userId) syncRecitationSession(userId, date, true).catch(console.error)
  }, [userId])

  return { streak, markEngagedToday }
}
