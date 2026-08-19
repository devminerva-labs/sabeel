import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArabicText } from '@/components/ArabicText'
import { getSurahCached } from '@/lib/api/quran.api'
import { getAyahDetail, type AyahDetail } from '@/lib/api/tafsir.api'
import { SURAH_DATA } from '@/content/surah-data'
import type { SurahCacheRecord } from '@/lib/db'

type AyahWithTafsir = SurahCacheRecord['ayahs'][number] & { detail?: AyahDetail; error?: boolean }

const CONCURRENCY = 4

/** Compiles the existing per-ayah tafsir (Ibn Kathir, Abridged — English,
 * via Quran.com's official API, see tafsir.api.ts) into one continuous
 * surah-wide reading view. Real, verified content re-presented — not a new
 * "surah lessons" source, which would need scholarly sourcing this app
 * doesn't have yet. */
export function SurahTafsirPage() {
  const { surahId } = useParams<{ surahId: string }>()
  const navigate = useNavigate()
  const id = Number(surahId)
  const surah = SURAH_DATA.find((s) => s.id === id)

  const [ayahs, setAyahs] = useState<AyahWithTafsir[] | null>(null)
  const [loadedCount, setLoadedCount] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    setAyahs(null)
    setLoadedCount(0)
    setFailed(false)

    async function run() {
      let base: SurahCacheRecord['ayahs']
      try {
        // Exclude the Bismillah pseudo-entry (ayah 0) — it has no tafsir
        // reference of its own. Same filter used for surah audio playback.
        base = (await getSurahCached(id)).filter((a) => !a.isBismillah && a.ayah > 0)
      } catch {
        if (!cancelled) setFailed(true)
        return
      }
      if (cancelled) return

      const withTafsir: AyahWithTafsir[] = base.map((a) => ({ ...a }))
      setAyahs(withTafsir)

      // Fetch tafsir with limited concurrency so a long surah (e.g. 286 ayat)
      // doesn't fire hundreds of requests at once.
      let cursor = 0
      async function worker() {
        while (cursor < base.length) {
          const i = cursor++
          const a = base[i]
          if (!a) continue
          try {
            const detail = await getAyahDetail(a.surah, a.ayah)
            if (cancelled) return
            withTafsir[i] = { ...a, detail }
          } catch {
            if (cancelled) return
            withTafsir[i] = { ...a, error: true }
          }
          if (!cancelled) {
            setAyahs([...withTafsir])
            setLoadedCount((c) => c + 1)
          }
        }
      }
      await Promise.all(Array.from({ length: CONCURRENCY }, worker))
    }

    run()
    return () => {
      cancelled = true
    }
  }, [id])

  if (!surah) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">Surah not found.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-primary font-medium hover:underline"
        >
          ← Back
        </button>
        <div>
          <h1 className="text-xl font-semibold">{surah.transliteration}</h1>
          <p className="text-xs text-muted-foreground">
            Tafsir · {surah.verseCount} ayat · {surah.revelationType === 'meccan' ? 'Meccan' : 'Medinan'}
          </p>
        </div>
      </div>

      {ayahs === null && !failed && (
        <p className="text-sm text-muted-foreground text-center py-8">Loading surah…</p>
      )}

      {failed && (
        <p className="text-sm text-muted-foreground text-center py-8">
          Could not load this surah. Check your connection and try again.
        </p>
      )}

      {ayahs && (
        <>
          {loadedCount < ayahs.length && (
            <div className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground text-center">
              Loading tafsir — {loadedCount}/{ayahs.length}
            </div>
          )}
          <div className="space-y-5">
            {ayahs.map((a, i) => {
              // Ibn Kathir often covers several ayat in one entry — the API
              // returns that same block for each ayah in the range. Only
              // show it once, on the last ayah of the range, so a short
              // surah doesn't repeat one long paragraph 3+ times.
              const nextSameTafsir = ayahs[i + 1]?.detail?.tafsir === a.detail?.tafsir
              let rangeStart = a.ayah
              for (let j = i - 1; j >= 0 && ayahs[j]?.detail?.tafsir === a.detail?.tafsir; j--) {
                rangeStart = ayahs[j]!.ayah
              }

              return (
                <div key={a.ayah} className="rounded-xl border border-border p-4 space-y-2">
                  <p className="text-[11px] font-semibold text-muted-foreground">Ayah {a.ayah}</p>
                  <ArabicText className="text-xl">{a.arabic}</ArabicText>
                  <p className="text-sm text-foreground">{a.translation}</p>
                  {a.detail?.tafsir && !nextSameTafsir && (
                    <div className="pt-1">
                      <p className="text-[11px] font-bold text-accent uppercase tracking-wide mb-1">
                        Tafsir · Ibn Kathir (Abridged)
                        {rangeStart !== a.ayah && ` · Ayahs ${rangeStart}-${a.ayah}`}
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                        {a.detail.tafsir}
                      </p>
                    </div>
                  )}
                  {a.error && (
                    <p className="text-xs text-muted-foreground italic">Tafsir unavailable for this ayah.</p>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
