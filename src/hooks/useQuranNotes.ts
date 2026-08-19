import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect } from 'react'
import { db } from '@/lib/db'
import { syncQuranNote, deleteQuranNoteRemote, pullQuranNotes } from '@/lib/api/quran-notes.api'

export function useQuranNotes(surahId: number, ayahNumber: number, userId?: string | null) {
  const notes = useLiveQuery(
    () => db.quranNotes.where('[surahId+ayahNumber]').equals([surahId, ayahNumber]).sortBy('createdAt'),
    [surahId, ayahNumber],
    [],
  )

  useEffect(() => {
    if (userId && surahId > 0 && ayahNumber > 0) {
      pullQuranNotes(userId, surahId, ayahNumber).catch(console.error)
    }
  }, [userId, surahId, ayahNumber])

  const addNote = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed) return
      const now = new Date().toISOString()
      const record = { surahId, ayahNumber, text: trimmed, createdAt: now, updatedAt: now }
      await db.quranNotes.add(record)
      if (userId) syncQuranNote(userId, record).catch(console.error)
    },
    [surahId, ayahNumber, userId],
  )

  const deleteNote = useCallback(
    async (id: number) => {
      const record = await db.quranNotes.get(id)
      await db.quranNotes.delete(id)
      if (userId && record) {
        deleteQuranNoteRemote(userId, record.surahId, record.ayahNumber, record.text, record.createdAt).catch(console.error)
      }
    },
    [userId],
  )

  return { notes, addNote, deleteNote }
}

/** All notes for a surah, in ayah order — the "compiled at end of surah" view. */
export function useSurahNotes(surahId: number) {
  return useLiveQuery(
    () => db.quranNotes.where('surahId').equals(surahId).sortBy('ayahNumber'),
    [surahId],
    [],
  )
}
