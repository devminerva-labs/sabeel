import { useEffect, useRef, useState } from 'react'
import { ArabicText } from '@/components/ArabicText'
import { TafsirText } from '@/components/TafsirText'
import { getAyahDetail, type AyahDetail } from '@/lib/api/tafsir.api'
import { useQuranNotes } from '@/hooks/useQuranNotes'
import { useAuth } from '@/hooks/useAuth'

// NOTE: audio source is still Alafasy (verses.quran.com), the pre-existing
// working reciter. Swapping to Al-Shuraim needs the exact mp3quran.net
// reciter ID confirmed first — see "Dependencies" in
// plans/sabeel-four-pillar-redesign.md Phase 1. Label reflects reality.
const RECITER_NAME = 'Mishary Al-Afasy'

interface Ayah {
  surah: number
  ayah: number
  arabic: string
  translation: string
}

interface AyahDetailSheetProps {
  ayah: Ayah | null
  surahName?: string
  onClose: () => void
}

function audioUrl(surah: number, ayah: number) {
  const s = String(surah).padStart(3, '0')
  const a = String(ayah).padStart(3, '0')
  return `https://verses.quran.com/Alafasy/mp3/${s}${a}.mp3`
}

function useAyahAudio(surah: number | null, ayah: number | null) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const listenerAcRef = useRef<AbortController | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  // Stop and reset audio whenever the ayah changes; abort listeners so they don't accumulate
  useEffect(() => {
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.src = ''
    }
    listenerAcRef.current?.abort()
    listenerAcRef.current = null
    audioRef.current = null
    setIsPlaying(false)
    setIsLoading(false)
    setProgress(0)
  }, [surah, ayah])

  function toggle() {
    if (surah === null || ayah === null) return

    if (!audioRef.current) {
      const audio = new Audio(audioUrl(surah, ayah))
      audioRef.current = audio

      const ac = new AbortController()
      listenerAcRef.current = ac
      const opts = { signal: ac.signal }
      audio.addEventListener('canplay', () => setIsLoading(false), opts)
      audio.addEventListener('ended', () => { setIsPlaying(false); setProgress(0) }, opts)
      audio.addEventListener('pause', () => setIsPlaying(false), opts)
      audio.addEventListener('play', () => setIsPlaying(true), opts)
      audio.addEventListener('error', () => { setIsLoading(false); setIsPlaying(false) }, opts)
      audio.addEventListener('timeupdate', () => {
        if (audio.duration > 0) setProgress(audio.currentTime / audio.duration)
      }, opts)
    }

    const audio = audioRef.current
    if (audio.paused) {
      setIsLoading(audio.readyState < 3) // HAVE_FUTURE_DATA
      audio.play().catch(() => {
        setIsLoading(false)
        setIsPlaying(false)
      })
    } else {
      audio.pause()
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      audioRef.current?.pause()
      listenerAcRef.current?.abort()
    }
  }, [])

  return { isPlaying, isLoading, progress, toggle }
}

export function AyahDetailSheet({ ayah, surahName, onClose }: AyahDetailSheetProps) {
  const [detail, setDetail] = useState<AyahDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const { isPlaying, isLoading: audioLoading, progress: audioProgress, toggle } = useAyahAudio(
    ayah?.surah ?? null,
    ayah?.ayah ?? null,
  )
  const { user } = useAuth()
  const { notes, addNote, deleteNote } = useQuranNotes(ayah?.surah ?? -1, ayah?.ayah ?? -1, user?.id)
  const [draftNote, setDraftNote] = useState('')

  useEffect(() => {
    if (!ayah) {
      setDetail(null)
      setError(false)
      return
    }
    setLoading(true)
    setError(false)
    setDetail(null)
    getAyahDetail(ayah.surah, ayah.ayah)
      .then(setDetail)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [ayah?.surah, ayah?.ayah])

  if (!ayah) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Ayah detail: ${surahName ?? `Surah ${ayah.surah}`} ${ayah.ayah}`}
        className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl shadow-2xl max-h-[85dvh] flex flex-col"
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border shrink-0">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              {surahName ?? `Surah ${ayah.surah}`}
            </p>
            <p className="text-sm font-semibold text-foreground">
              Ayah {ayah.ayah}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close ayah detail"
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
          >
            ✕
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto px-5 pb-8 pt-4 space-y-5 flex-1">
          {/* Arabic text — large and prominent */}
          <ArabicText as="p" className="text-3xl leading-[2.8] text-right text-foreground">
            {ayah.arabic} ﴿{ayah.ayah}﴾
          </ArabicText>

          {/* Reciter bar — real playback progress, not decorative */}
          <div className="flex items-center gap-3 rounded-xl bg-muted px-3 py-2.5">
            <button
              onClick={toggle}
              aria-label={isPlaying ? 'Pause recitation' : 'Play recitation'}
              disabled={audioLoading}
              className="flex items-center justify-center w-9 h-9 rounded-full bg-primary text-primary-foreground shrink-0 disabled:opacity-40"
            >
              {audioLoading ? (
                <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin block" />
              ) : isPlaying ? (
                <PauseIcon />
              ) : (
                <PlayIcon />
              )}
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">{RECITER_NAME}</p>
              <div className="h-1 rounded-full bg-border mt-1.5 relative overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-primary rounded-full transition-[width] duration-150"
                  style={{ width: `${Math.round(audioProgress * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Tafsir loading skeleton */}
          {loading && (
            <div className="space-y-2 animate-pulse">
              <div className="h-3 rounded bg-muted w-3/4" />
              <div className="h-3 rounded bg-muted w-1/2" />
            </div>
          )}

          {!loading && detail && (
            <>
              {detail.transliteration && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                    Transliteration
                  </p>
                  <p className="text-sm text-foreground italic leading-relaxed">
                    {detail.transliteration}
                  </p>
                </div>
              )}

              {/* Translation */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                  Translation
                </p>
                <p className="text-sm text-foreground leading-relaxed">
                  {ayah.translation}
                </p>
              </div>

              {detail.tafsir && (
                <div>
                  <p className="text-xs font-bold text-accent uppercase tracking-wide mb-1">
                    Tafsir · Ibn Kathir (Abridged) · Ayah {ayah.ayah}
                  </p>
                  <TafsirText text={detail.tafsir} className="text-sm text-foreground leading-relaxed" />
                </div>
              )}
            </>
          )}

          {error && (
            <p className="text-sm text-muted-foreground">
              Could not load detail. Check your connection.
            </p>
          )}

          {/* Translation always visible as fallback when detail not loaded */}
          {!loading && !detail && !error && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                Translation
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {ayah.translation}
              </p>
            </div>
          )}

          {/* Notes — local, ayah-anchored; compiled per-surah on QuranPage */}
          <div className="pt-2 border-t border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Your notes
            </p>
            <div className="space-y-2 mb-3">
              {notes.map((note) => (
                <div key={note.id} className="flex items-start gap-2 rounded-lg bg-muted px-3 py-2">
                  <p className="text-sm text-foreground flex-1 leading-relaxed">{note.text}</p>
                  <button
                    onClick={() => note.id && deleteNote(note.id)}
                    aria-label="Delete note"
                    className="text-muted-foreground hover:text-foreground text-xs shrink-0"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <textarea
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder="Write a reflection on this ayah..."
                rows={2}
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground resize-none"
              />
              <button
                onClick={async () => {
                  await addNote(draftNote)
                  setDraftNote('')
                }}
                disabled={!draftNote.trim()}
                className="self-end rounded-lg bg-primary text-primary-foreground px-3 py-2 text-sm font-semibold disabled:opacity-40"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M3 2.5l10 5.5-10 5.5V2.5z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="3" y="2" width="4" height="12" rx="1" />
      <rect x="9" y="2" width="4" height="12" rx="1" />
    </svg>
  )
}
