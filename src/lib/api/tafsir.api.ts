import { db } from '@/lib/db'

const ALQURAN_API = 'https://api.alquran.cloud/v1'
// Quran.com's official public API. Verified via curl: genuine English prose
// (Ibn Kathir, Abridged), CORS-open (access-control-allow-origin: *), no
// auth required. alquran.cloud has no English tafsir edition at all — see
// TAFSIR_SCHEMA_VERSION note below.
const QDC_TAFSIR_API = 'https://api.qurancdn.com/api/qdc/tafsirs/en-tafisr-ibn-kathir/by_ayah'
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000 // 7 days
// Bumped 2 -> 3: previous source (ar.muyassar) was Arabic-only. Forces every
// previously-cached Arabic entry to be re-fetched from the genuine English
// Ibn Kathir (Abridged) tafsir now used below.
const TAFSIR_SCHEMA_VERSION = 3

export interface AyahDetail {
  surah: number
  ayah: number
  transliteration: string
  tafsir: string
}

function stripHtml(html: string): string {
  return html
    .replace(/<\/(p|h[1-6]|li|div)>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export async function getAyahDetail(surah: number, ayah: number): Promise<AyahDetail> {
  const key = `${surah}:${ayah}`

  const cached = await db.tafsirCache.get(key)
  if (cached && cached.schemaVersion === TAFSIR_SCHEMA_VERSION) {
    const age = Date.now() - new Date(cached.fetchedAt).getTime()
    if (age < CACHE_TTL_MS) {
      return { surah, ayah, transliteration: cached.transliteration, tafsir: cached.tafsir }
    }
  }

  const ref = `${surah}:${ayah}`
  const [translitRes, tafsirRes] = await Promise.all([
    fetch(`${ALQURAN_API}/ayah/${ref}/en.transliteration`),
    fetch(`${QDC_TAFSIR_API}/${ref}`),
  ])

  if (!translitRes.ok || !tafsirRes.ok) {
    throw new Error(`Failed to fetch ayah detail for ${ref}`)
  }

  const [translitData, tafsirData] = await Promise.all([translitRes.json(), tafsirRes.json()])

  const transliteration: string = translitData?.data?.text ?? ''
  const rawTafsir: string = tafsirData?.tafsir?.text ?? ''
  const tafsir = stripHtml(rawTafsir)

  await db.tafsirCache.put({
    surahAyah: key,
    transliteration,
    tafsir,
    fetchedAt: new Date().toISOString(),
    schemaVersion: TAFSIR_SCHEMA_VERSION,
  })

  return { surah, ayah, transliteration, tafsir }
}
