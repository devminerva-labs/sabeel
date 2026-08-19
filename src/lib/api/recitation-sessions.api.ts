import { supabase } from '@/lib/supabase/client'
import { db } from '@/lib/db'

// `engaged` only ever goes false -> true locally (see useRecitationStreak),
// so this is a ratchet like adhkar-sessions.api.ts, not last-write-wins:
// a remote `true` should never be downgraded by a stale local `false`.

export async function syncRecitationSession(userId: string, date: string, engaged: boolean): Promise<void> {
  if (!supabase) return

  const { error } = await supabase
    .from('recitation_sessions')
    .upsert({ user_id: userId, date, engaged }, { onConflict: 'user_id,date' })

  if (error) {
    console.error('[sync] recitation_sessions upsert failed:', error.message)
  }
}

export async function pullRecitationSessions(userId: string, sinceDate: string): Promise<void> {
  if (!supabase) return

  const { data, error } = await supabase
    .from('recitation_sessions')
    .select('*')
    .eq('user_id', userId)
    .gte('date', sinceDate)

  if (error || !data) return

  for (const row of data) {
    if (!row.engaged) continue
    const existing = await db.recitationSessions.where('date').equals(row.date).first()
    if (existing) {
      if (!existing.engaged) {
        await db.recitationSessions.update(existing.id!, { engaged: true, syncedAt: new Date().toISOString() })
      }
    } else {
      await db.recitationSessions.add({ date: row.date, engaged: true, syncedAt: new Date().toISOString() })
    }
  }
}
