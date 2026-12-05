import { supabase } from '@/lib/supabase/client'
import { db } from '@/lib/db'

// Notes only support add/delete today (no in-place edit), so sync is
// insert-only — there's no update conflict to resolve. Matching on
// (surah, ayah, text, createdAt) rather than a shared id, since local ids
// are Dexie autoincrement integers, not the same space as Supabase UUIDs.

export async function syncQuranNote(
  userId: string,
  record: { surahId: number; ayahNumber: number; text: string; createdAt: string; updatedAt: string },
): Promise<void> {
  if (!supabase) return

  const { error } = await supabase.from('quran_notes').insert({
    user_id: userId,
    surah_id: record.surahId,
    ayah_number: record.ayahNumber,
    text: record.text,
    created_at: record.createdAt,
    updated_at: record.updatedAt,
  })

  if (error) {
    console.error('[sync] quran_notes insert failed:', error.message)
  }
}

export async function deleteQuranNoteRemote(
  userId: string,
  surahId: number,
  ayahNumber: number,
  text: string,
  createdAt: string,
): Promise<void> {
  if (!supabase) return

  const { error } = await supabase
    .from('quran_notes')
    .delete()
    .eq('user_id', userId)
    .eq('surah_id', surahId)
    .eq('ayah_number', ayahNumber)
    .eq('text', text)
    .eq('created_at', createdAt)

  if (error) {
    console.error('[sync] quran_notes delete failed:', error.message)
  }
}

export async function pullQuranNotes(userId: string, surahId: number, ayahNumber: number): Promise<void> {
  if (!supabase) return

  const { data, error } = await supabase
    .from('quran_notes')
    .select('*')
    .eq('user_id', userId)
    .eq('surah_id', surahId)
    .eq('ayah_number', ayahNumber)

  if (error || !data) return

  const local = await db.quranNotes
    .where('[surahId+ayahNumber]')
    .equals([surahId, ayahNumber])
    .toArray()

  for (const row of data) {
    const existing = local.find((n) => n.text === row.text && n.createdAt === row.created_at)
    if (!existing) {
      await db.quranNotes.add({
        surahId: row.surah_id,
        ayahNumber: row.ayah_number,
        text: row.text,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        syncedAt: new Date().toISOString(),
      })
    }
  }
}
