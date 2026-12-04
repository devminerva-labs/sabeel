import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuranReader, type UseQuranReaderOptions } from '@/hooks/useQuranReader'
import { AyahDetailSheet } from '@/components/AyahDetailSheet'
import { VerseRow } from '@/components/VerseRow'
import { db } from '@/lib/db'
import { unlockAudioContext } from '@/lib/audio-unlock'

function ayahAudioUrl(surah: number, ayah: number): string {
  const s = String(surah).padStart(3, '0')
  const a = String(ayah).padStart(3, '0')
  return `https://verses.quran.com/Alafasy/mp3/${s}${a}.mp3`
}

function useSurahAudio() {
  // Pre-create the Audio element once — iOS requires the element to exist before
  // the first play() call and to NOT be recreated mid-gesture-stack.
  // Never null this ref; just pause() and overwrite src on each play.
  const audioRef = useRef<HTMLAudioElement>(new Audio())
  const queueRef = useRef<{ surah: number; ayah: number }[]>([])
  const indexRef = useRef(0)
  const [playingSurah, setPlayingSurah] = useState<number | null>(null)
  const [currentAyah, setCurrentAyah] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [playError, setPlayError] = useState<string | null>(null)

  const stop = useCallback(() => {
    const audio = audioRef.current
    audio.onended  = null
    audio.onerror  = null
    audio.oncanplay = null
    audio.pause()
    // Do NOT clear src or null the ref — clearing src taints the element on iOS,
    // causing subsequent play() calls to fail even within a user gesture.
    queueRef.current = []
    indexRef.current = 0
    setPlayingSurah(null)
    setCurrentAyah(0)
    setIsLoading(false)
  }, [])

  const playNext = useCallback(() => {
    const queue = queueRef.current
    const idx = indexRef.current

    const verse = queue[idx]
    if (!verse) {
      stop()
      return
    }

    setCurrentAyah(verse.ayah)

    const audio = audioRef.current
    audio.onended  = null
    audio.onerror  = null
    audio.oncanplay = null
    audio.src = ayahAudioUrl(verse.surah, verse.ayah)
    audio.load() // Required on iOS 17.2+ — re-initializes after src change
    setIsLoading(true)

    audio.oncanplay = () => setIsLoading(false)
    audio.onended = () => {
      indexRef.current++
      playNext()
    }
    audio.onerror = () => {
      // Skip to next verse on error
      indexRef.current++
      playNext()
    }

    audio.play().catch((err: unknown) => {
      // AbortError is expected during rapid src changes — skip, don't stop
      if (err instanceof DOMException && err.name === 'AbortError') return
      const name = err instanceof DOMException ? err.name : 'UnknownError'
      if (name === 'NotAllowedError') {
        setPlayError('Tap the button again to play audio')
      } else {
        setPlayError('Could not load audio — check your connection')
      }
      stop()
    })
  }, [stop])

  const play = useCallback((surah: number, verses: { surah: number; ayah: number }[]) => {
    setPlayError(null)
    stop()
    queueRef.current = verses
    indexRef.current = 0
    setPlayingSurah(surah)
    playNext()
  }, [stop, playNext])

  const toggle = useCallback((surah: number, verses: { surah: number; ayah: number }[]) => {
    if (playingSurah === surah) {
      stop()
    } else {
      play(surah, verses)
    }
  }, [playingSurah, play, stop])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      const audio = audioRef.current
      audio.onended  = null
      audio.onerror  = null
      audio.oncanplay = null
      audio.pause()
      queueRef.current = []
    }
  }, [])

  return { playingSurah, currentAyah, isLoading, playError, toggle, stop }
}

// Surah names for headers (all 114)
const SURAH_NAMES: Record<number, { arabic: string; english: string }> = {
  1: { arabic: 'الفاتحة', english: 'Al-Fatiha' },
  2: { arabic: 'البقرة', english: 'Al-Baqarah' },
  3: { arabic: 'آل عمران', english: "Ali 'Imran" },
  4: { arabic: 'النساء', english: 'An-Nisa' },
  5: { arabic: 'المائدة', english: "Al-Ma'idah" },
  6: { arabic: 'الأنعام', english: "Al-An'am" },
  7: { arabic: 'الأعراف', english: "Al-A'raf" },
  8: { arabic: 'الأنفال', english: 'Al-Anfal' },
  9: { arabic: 'التوبة', english: 'At-Tawbah' },
  10: { arabic: 'يونس', english: 'Yunus' },
  11: { arabic: 'هود', english: 'Hud' },
  12: { arabic: 'يوسف', english: 'Yusuf' },
  13: { arabic: 'الرعد', english: "Ar-Ra'd" },
  14: { arabic: 'إبراهيم', english: 'Ibrahim' },
  15: { arabic: 'الحجر', english: 'Al-Hijr' },
  16: { arabic: 'النحل', english: 'An-Nahl' },
  17: { arabic: 'الإسراء', english: 'Al-Isra' },
  18: { arabic: 'الكهف', english: 'Al-Kahf' },
  19: { arabic: 'مريم', english: 'Maryam' },
  20: { arabic: 'طه', english: 'Ta-Ha' },
  21: { arabic: 'الأنبياء', english: 'Al-Anbiya' },
  22: { arabic: 'الحج', english: 'Al-Hajj' },
  23: { arabic: 'المؤمنون', english: "Al-Mu'minun" },
  24: { arabic: 'النور', english: 'An-Nur' },
  25: { arabic: 'الفرقان', english: 'Al-Furqan' },
  26: { arabic: 'الشعراء', english: "Ash-Shu'ara" },
  27: { arabic: 'النمل', english: 'An-Naml' },
  28: { arabic: 'القصص', english: 'Al-Qasas' },
  29: { arabic: 'العنكبوت', english: 'Al-Ankabut' },
  30: { arabic: 'الروم', english: 'Ar-Rum' },
  31: { arabic: 'لقمان', english: 'Luqman' },
  32: { arabic: 'السجدة', english: 'As-Sajdah' },
  33: { arabic: 'الأحزاب', english: 'Al-Ahzab' },
  34: { arabic: 'سبأ', english: "Saba'" },
  35: { arabic: 'فاطر', english: 'Fatir' },
  36: { arabic: 'يس', english: 'Ya-Sin' },
  37: { arabic: 'الصافات', english: 'As-Saffat' },
  38: { arabic: 'ص', english: 'Sad' },
  39: { arabic: 'الزمر', english: 'Az-Zumar' },
  40: { arabic: 'غافر', english: 'Ghafir' },
  41: { arabic: 'فصلت', english: 'Fussilat' },
  42: { arabic: 'الشورى', english: 'Ash-Shura' },
  43: { arabic: 'الزخرف', english: 'Az-Zukhruf' },
  44: { arabic: 'الدخان', english: 'Ad-Dukhan' },
  45: { arabic: 'الجاثية', english: 'Al-Jathiyah' },
  46: { arabic: 'الأحقاف', english: 'Al-Ahqaf' },
  47: { arabic: 'محمد', english: 'Muhammad' },
  48: { arabic: 'الفتح', english: 'Al-Fath' },
  49: { arabic: 'الحجرات', english: 'Al-Hujurat' },
  50: { arabic: 'ق', english: 'Qaf' },
  51: { arabic: 'الذاريات', english: 'Adh-Dhariyat' },
  52: { arabic: 'الطور', english: 'At-Tur' },
  53: { arabic: 'النجم', english: 'An-Najm' },
  54: { arabic: 'القمر', english: 'Al-Qamar' },
  55: { arabic: 'الرحمن', english: 'Ar-Rahman' },
  56: { arabic: 'الواقعة', english: "Al-Waqi'ah" },
  57: { arabic: 'الحديد', english: 'Al-Hadid' },
  58: { arabic: 'المجادلة', english: 'Al-Mujadila' },
  59: { arabic: 'الحشر', english: 'Al-Hashr' },
  60: { arabic: 'الممتحنة', english: 'Al-Mumtahanah' },
  61: { arabic: 'الصف', english: 'As-Saff' },
  62: { arabic: 'الجمعة', english: "Al-Jumu'ah" },
  63: { arabic: 'المنافقون', english: 'Al-Munafiqun' },
  64: { arabic: 'التغابن', english: 'At-Taghabun' },
  65: { arabic: 'الطلاق', english: 'At-Talaq' },
  66: { arabic: 'التحريم', english: 'At-Tahrim' },
  67: { arabic: 'الملك', english: 'Al-Mulk' },
  68: { arabic: 'القلم', english: 'Al-Qalam' },
  69: { arabic: 'الحاقة', english: 'Al-Haqqah' },
  70: { arabic: 'المعارج', english: "Al-Ma'arij" },
  71: { arabic: 'نوح', english: 'Nuh' },
  72: { arabic: 'الجن', english: 'Al-Jinn' },
  73: { arabic: 'المزمل', english: 'Al-Muzzammil' },
  74: { arabic: 'المدثر', english: 'Al-Muddaththir' },
  75: { arabic: 'القيامة', english: 'Al-Qiyamah' },
  76: { arabic: 'الإنسان', english: 'Al-Insan' },
  77: { arabic: 'المرسلات', english: 'Al-Mursalat' },
  78: { arabic: 'النبأ', english: 'An-Naba' },
  79: { arabic: 'النازعات', english: "An-Nazi'at" },
  80: { arabic: 'عبس', english: 'Abasa' },
  81: { arabic: 'التكوير', english: 'At-Takwir' },
  82: { arabic: 'الانفطار', english: 'Al-Infitar' },
  83: { arabic: 'المطففين', english: 'Al-Mutaffifin' },
  84: { arabic: 'الانشقاق', english: 'Al-Inshiqaq' },
  85: { arabic: 'البروج', english: 'Al-Buruj' },
  86: { arabic: 'الطارق', english: 'At-Tariq' },
  87: { arabic: 'الأعلى', english: "Al-A'la" },
  88: { arabic: 'الغاشية', english: 'Al-Ghashiyah' },
  89: { arabic: 'الفجر', english: 'Al-Fajr' },
  90: { arabic: 'البلد', english: 'Al-Balad' },
  91: { arabic: 'الشمس', english: 'Ash-Shams' },
  92: { arabic: 'الليل', english: 'Al-Layl' },
  93: { arabic: 'الضحى', english: 'Ad-Duha' },
  94: { arabic: 'الشرح', english: 'Ash-Sharh' },
  95: { arabic: 'التين', english: 'At-Tin' },
  96: { arabic: 'العلق', english: "Al-'Alaq" },
  97: { arabic: 'القدر', english: 'Al-Qadr' },
  98: { arabic: 'البينة', english: 'Al-Bayyinah' },
  99: { arabic: 'الزلزلة', english: 'Az-Zalzalah' },
  100: { arabic: 'العاديات', english: "Al-'Adiyat" },
  101: { arabic: 'القارعة', english: "Al-Qari'ah" },
  102: { arabic: 'التكاثر', english: 'At-Takathur' },
  103: { arabic: 'العصر', english: "Al-'Asr" },
  104: { arabic: 'الهمزة', english: 'Al-Humazah' },
  105: { arabic: 'الفيل', english: 'Al-Fil' },
  106: { arabic: 'قريش', english: 'Quraysh' },
  107: { arabic: 'الماعون', english: "Al-Ma'un" },
  108: { arabic: 'الكوثر', english: 'Al-Kawthar' },
  109: { arabic: 'الكافرون', english: 'Al-Kafirun' },
  110: { arabic: 'النصر', english: 'An-Nasr' },
  111: { arabic: 'المسد', english: 'Al-Masad' },
  112: { arabic: 'الإخلاص', english: 'Al-Ikhlas' },
  113: { arabic: 'الفلق', english: 'Al-Falaq' },
  114: { arabic: 'الناس', english: 'An-Nas' },
}

// Eastern Arabic numerals
const EASTERN_ARABIC = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']

function toArabicNumeral(n: number): string {
  return String(n)
    .split('')
    .map((d) => EASTERN_ARABIC[Number(d)])
    .join('')
}

interface Ayah {
  surah: number
  ayah: number
  arabic: string
  translation: string
  isBismillah?: boolean
}

interface SurahGroup {
  surah: number
  name: { arabic: string; english: string } | undefined
  ayahs: Ayah[]
}

// Number of verses per page (approximate — surah headers may add visual weight)
const VERSES_PER_PAGE = 15

// Base props shared between modes
interface QuranReaderBaseProps {
  onStartReading?: () => void
  onFinishReading?: () => void
  onSurahRead?: (surahNumber: number) => void
}

// Juz mode props
interface QuranReaderJuzProps extends QuranReaderBaseProps {
  mode: 'juz'
  juzNumber: number
  targetSurah?: number  // Optional: jump to specific surah within juz
}

// Surah mode props
interface QuranReaderSurahProps extends QuranReaderBaseProps {
  mode: 'surah'
  surahNumber: number
}

type QuranReaderProps = QuranReaderJuzProps | QuranReaderSurahProps

type FontSize = 'small' | 'medium' | 'large'

const FONT_SIZE_STORAGE_KEY = 'sabeel-quran-font-size'

function getSavedFontSize(): FontSize {
  const saved = localStorage.getItem(FONT_SIZE_STORAGE_KEY) as FontSize | null
  return saved && ['small', 'medium', 'large'].includes(saved) ? saved : 'medium'
}

function saveFontSize(size: FontSize) {
  localStorage.setItem(FONT_SIZE_STORAGE_KEY, size)
}

type ReadingMode = 'mushaf' | 'verses'

const READING_MODE_STORAGE_KEY = 'sabeel-quran-reading-mode'

function getSavedReadingMode(): ReadingMode {
  const saved = localStorage.getItem(READING_MODE_STORAGE_KEY) as ReadingMode | null
  return saved === 'verses' ? 'verses' : 'mushaf'
}

function saveReadingMode(mode: ReadingMode) {
  localStorage.setItem(READING_MODE_STORAGE_KEY, mode)
}

export function QuranReader(props: QuranReaderProps) {
  const navigate = useNavigate()
  // Determine mode and extract relevant props
  const isJuzMode = props.mode === 'juz'
  const juzNumber = isJuzMode ? props.juzNumber : 0
  const surahNumber = !isJuzMode ? props.surahNumber : 0
  const targetSurah = isJuzMode ? props.targetSurah : undefined
  const { onStartReading, onFinishReading, onSurahRead } = props
  
  // Set up the query based on mode
  const readerOptions: UseQuranReaderOptions = isJuzMode 
    ? { mode: 'juz', juzNumber }
    : { mode: 'surah', surahNumber }
  
  const { ayahs, isLoading, error } = useQuranReader(readerOptions)
  const [selectedAyah, setSelectedAyah] = useState<Ayah | null>(null)
  const [selectedSurahName, setSelectedSurahName] = useState<string | undefined>(undefined)
  const [currentPage, setCurrentPage] = useState(0)
  const [slideDirection, setSlideDirection] = useState<'left' | 'right' | null>(null)
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null)
  const [slideKey, setSlideKey] = useState(0)
  const [fontSize, setFontSize] = useState<FontSize>(getSavedFontSize())
  const [readingMode, setReadingMode] = useState<ReadingMode>(getSavedReadingMode())
  const { playingSurah, currentAyah, isLoading: audioLoading, playError: audioPlayError, toggle: toggleSurahAudio } = useSurahAudio()
  const startCalledRef = useRef(false)
  const finishCalledRef = useRef(false)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  // Reset tracking refs when the content changes (new juz or surah selected)
  useEffect(() => {
    startCalledRef.current = false
    finishCalledRef.current = false
  }, [juzNumber, surahNumber])
  const pageContainerRef = useRef<HTMLDivElement>(null)

  // Group ayahs by surah
  const surahGroups = useMemo(() => {
    const groups: SurahGroup[] = []
    let current: SurahGroup | null = null

    for (const ayah of ayahs) {
      if (!current || ayah.surah !== current.surah) {
        current = {
          surah: ayah.surah,
          name: SURAH_NAMES[ayah.surah],
          ayahs: [],
        }
        groups.push(current)
      }
      current.ayahs.push(ayah)
    }

    return groups
  }, [ayahs])

  // Split into pages — each page is a slice of contiguous ayahs
  const pages = useMemo(() => {
    if (ayahs.length === 0) return []
    const result: Ayah[][] = []
    for (let i = 0; i < ayahs.length; i += VERSES_PER_PAGE) {
      result.push(ayahs.slice(i, i + VERSES_PER_PAGE))
    }
    return result
  }, [ayahs])

  const totalPages = pages.length

  // Restore bookmark on mount (only if no targetSurah override, and only in Juz mode)
  const bookmarkRestoredRef = useRef(false)
  useEffect(() => {
    if (!isJuzMode || targetSurah || bookmarkRestoredRef.current || pages.length === 0) return
    bookmarkRestoredRef.current = true
    db.readingBookmarks.get(juzNumber).then((bookmark) => {
      if (bookmark && bookmark.page > 0 && bookmark.page < pages.length) {
        setCurrentPage(bookmark.page)
      }
    })
  }, [isJuzMode, juzNumber, targetSurah, pages.length])

  // Find page containing target surah - ensure it opens at Bismillah (ayah 0) or ayah 1
  useEffect(() => {
    if (!targetSurah || pages.length === 0) return
    // Look for the first occurrence of the surah, prioritizing Bismillah (ayah 0) or verse 1
    let pageIdx = pages.findIndex((page) =>
      page.some((a) => a.surah === targetSurah && (a.isBismillah || a.ayah === 0 || a.ayah === 1)),
    )
    // If not found at start, look for any occurrence of the surah
    if (pageIdx < 0) {
      pageIdx = pages.findIndex((page) =>
        page.some((a) => a.surah === targetSurah),
      )
    }
    if (pageIdx >= 0) setCurrentPage(pageIdx)
  }, [targetSurah, pages])

  // Save bookmark whenever page changes (only in Juz mode).
  // Only save after the bookmark restore has completed to avoid overwriting
  // the saved position with page 0 on initial mount.
  useEffect(() => {
    if (!isJuzMode || pages.length === 0 || !bookmarkRestoredRef.current) return
    db.readingBookmarks.put({
      juzNumber,
      page: currentPage,
      updatedAt: new Date().toISOString(),
    })
  }, [isJuzMode, juzNumber, currentPage, pages.length])

  // Auto-track: mark juz as "in_progress" when content loads
  useEffect(() => {
    if (!isLoading && ayahs.length > 0 && !startCalledRef.current) {
      startCalledRef.current = true
      onStartReading?.()
    }
  }, [isLoading, ayahs.length, onStartReading])

  // Auto-track: mark juz as "completed" when user reaches last page
  useEffect(() => {
    if (totalPages > 0 && currentPage === totalPages - 1 && !finishCalledRef.current) {
      finishCalledRef.current = true
      onFinishReading?.()
    }
  }, [currentPage, totalPages, onFinishReading])

  // Auto-track surahs: when a page is viewed, check if any surah ends on this or previous pages
  useEffect(() => {
    if (!onSurahRead || pages.length === 0) return
    // Collect all ayahs up to and including current page
    const seenAyahs = pages.slice(0, currentPage + 1).flat()
    // Find surahs whose last ayah in this juz has been shown
    const surahsOnPage = new Set(seenAyahs.map((a) => a.surah))
    for (const surahNum of surahsOnPage) {
      const group = surahGroups.find((g) => g.surah === surahNum)
      if (!group) continue
      const lastAyah = group.ayahs[group.ayahs.length - 1]
      if (lastAyah && seenAyahs.includes(lastAyah)) {
        onSurahRead(surahNum)
      }
    }
  }, [currentPage, pages, surahGroups, onSurahRead])

  // Navigate pages with slide direction (RTL: next = left, prev = right)
  const goToPage = useCallback((page: number) => {
    const clamped = Math.max(0, Math.min(page, totalPages - 1))
    if (clamped === currentPage) return
    // For RTL: going to next page (higher number) slides left, going to prev slides right
    setSlideDirection(clamped > currentPage ? 'left' : 'right')
    setFlipDirection(clamped > currentPage ? 'next' : 'prev')
    setSlideKey((k) => k + 1)
    setCurrentPage(clamped)
    pageContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    // Reset flip animation after it completes
    setTimeout(() => setFlipDirection(null), 600)
  }, [totalPages, currentPage])

  // RTL navigation: next page is to the left, previous is to the right
  const nextPage = useCallback(() => goToPage(currentPage + 1), [currentPage, goToPage])
  const prevPage = useCallback(() => goToPage(currentPage - 1), [currentPage, goToPage])

  // Touch swipe handling - RTL: swipe left goes to NEXT page (Arabic book style)
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0]
    if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }, [])

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!touchStartRef.current) return
    const touch = e.changedTouches[0]
    if (!touch) return

    const dx = touch.clientX - touchStartRef.current.x
    const dy = touch.clientY - touchStartRef.current.y
    touchStartRef.current = null

    // Only trigger if horizontal swipe > 50px and more horizontal than vertical
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      // RTL: Swipe left = NEXT page (turning page forward in Arabic book)
      // Swipe right = PREVIOUS page
      if (dx < 0) nextPage()
      else prevPage()
    }
  }, [nextPage, prevPage])

  // Keyboard navigation - RTL: ArrowLeft goes NEXT (towards end of book)
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      // RTL navigation: Left arrow goes to next page, Right arrow goes to previous
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') nextPage()
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') prevPage()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [nextPage, prevPage])

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse px-1" aria-label="Loading Quran verses">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-2 py-2">
            <div className="h-8 rounded bg-muted w-full" />
            <div className="h-8 rounded bg-muted" style={{ width: `${60 + (i % 5) * 8}%` }} />
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    const isOffline = !navigator.onLine
    const errorTitle = isJuzMode 
      ? `Failed to load Juz ${juzNumber}`
      : `Failed to load Surah ${SURAH_NAMES[surahNumber]?.english ?? surahNumber}`
    return (
      <div className="text-center py-12 space-y-3">
        <p className="text-red-500 font-medium">{errorTitle}</p>
        <p className="text-sm text-muted-foreground">
          {isOffline
            ? `You are offline. This ${isJuzMode ? 'Juz' : 'Surah'} needs to be loaded online at least once before it can be read offline.`
            : 'Check your internet connection and try again.'}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="text-sm text-primary font-medium hover:underline"
        >
          Retry
        </button>
      </div>
    )
  }

  // Get current page ayahs and group them by surah for rendering
  const pageAyahs = pages[currentPage] ?? []
  const pageGroups: SurahGroup[] = []
  let currentGroup: SurahGroup | null = null
  for (const ayah of pageAyahs) {
    if (!currentGroup || ayah.surah !== currentGroup.surah) {
      currentGroup = { surah: ayah.surah, name: SURAH_NAMES[ayah.surah], ayahs: [] }
      pageGroups.push(currentGroup)
    }
    currentGroup.ayahs.push(ayah)
  }

  // Check if a surah header should show (first ayah of surah on this page, or ayah 0/1)
  const surahStartsOnPage = (group: SurahGroup): boolean => {
    const firstAyah = group.ayahs[0]
    if (!firstAyah) return false
    // Show header if the first verse of this group is the first real verse (ayah 0 or 1)
    // or if it's a bismillah
    if (firstAyah.isBismillah || firstAyah.ayah <= 1) return true
    // Show if the previous page doesn't contain this surah (i.e., surah begins on this page)
    const prevPageAyahs = pages[currentPage - 1] ?? []
    return !prevPageAyahs.some((a) => a.surah === group.surah)
  }

  // Determine animation classes
  const slideClass = slideDirection === 'left'
    ? 'mushaf-slide-enter-left'
    : slideDirection === 'right'
      ? 'mushaf-slide-enter-right'
      : ''
  const flipClass = flipDirection === 'next' 
    ? 'mushaf-flip-next' 
    : flipDirection === 'prev' 
      ? 'mushaf-flip-prev' 
      : ''

  return (
    <>
      {/* Audio play error — shown persistently until dismissed or audio plays again */}
      {audioPlayError && playingSurah === null && (
        <p className="text-xs text-red-500 text-center px-1">{audioPlayError}</p>
      )}

      {/* Reading mode toggle — Reading (mushaf) vs Verse by Verse (translation inline) */}
      <div className="flex rounded-full bg-muted p-1 mb-3 text-sm font-semibold">
        {(['mushaf', 'verses'] as const).map((m) => (
          <button
            key={m}
            onClick={() => { setReadingMode(m); saveReadingMode(m) }}
            className={`flex-1 py-1.5 rounded-full transition-colors ${
              readingMode === m ? 'bg-background-raised text-foreground shadow-sm' : 'text-muted-foreground'
            }`}
          >
            {m === 'mushaf' ? 'Reading' : 'Verse by Verse'}
          </button>
        ))}
      </div>

      {readingMode === 'verses' ? (
        <div>
          {surahGroups.map((group) => (
            <div key={`verses-${group.surah}`}>
              {group.name && (
                <div className="text-center py-4">
                  <p className="text-xl font-bold font-arabic" lang="ar">{group.name.arabic}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{group.name.english}</p>
                </div>
              )}
              {group.ayahs.map((ayah) =>
                ayah.isBismillah ? (
                  <p key={`bismillah-${ayah.surah}`} className="mushaf-bismillah">{ayah.arabic}</p>
                ) : (
                  <VerseRow
                    key={`${ayah.surah}-${ayah.ayah}`}
                    ayah={ayah}
                    ayahNumeral={toArabicNumeral(ayah.ayah)}
                    onOpenDetail={() => {
                      setSelectedAyah(ayah)
                      setSelectedSurahName(group.name?.english)
                    }}
                  />
                ),
              )}
            </div>
          ))}
          <AyahDetailSheet
            ayah={selectedAyah}
            surahName={selectedSurahName}
            onClose={() => setSelectedAyah(null)}
          />
        </div>
      ) : (
      <>
      {/* Header with font size controls */}
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Font:</span>
          <div className="flex rounded-md border border-border overflow-hidden text-xs">
            {(['small', 'medium', 'large'] as const).map((size) => (
              <button
                key={size}
                onClick={() => { setFontSize(size); saveFontSize(size) }}
                className={`px-2 py-1 transition-colors ${
                  fontSize === size
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-background hover:bg-muted'
                }`}
              >
                {size.charAt(0).toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <span className="text-xs text-muted-foreground">Page {currentPage + 1} of {totalPages}</span>
      </div>

      {/* Page content with swipe */}
      <div
        ref={pageContainerRef}
        className="mushaf-page-slider"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className={`mushaf-page min-h-[60vh] font-size-${fontSize}`}>
          <div key={slideKey} className={`${slideClass} ${flipClass}`}>
            {pageGroups.map((group) => (
              <div key={`${group.surah}-${group.ayahs[0]?.ayah}`}>
                {/* Surah header — only if the surah starts on this page */}
                {group.name && surahStartsOnPage(group) && (
                  <div className="surah-header-ornament">
                    <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-arabic)' }} lang="ar">
                      {group.name.arabic}
                    </h2>
                    <p className="text-sm text-muted-foreground mt-0.5">{group.name.english}</p>
                    <button
                      onClick={() => {
                        unlockAudioContext() // Required for iOS Safari
                        const fullGroup = surahGroups.find((g) => g.surah === group.surah)
                        const verses = (fullGroup?.ayahs ?? group.ayahs)
                          .filter((a) => !a.isBismillah && a.ayah > 0)
                          .map((a) => ({ surah: a.surah, ayah: a.ayah }))
                        toggleSurahAudio(group.surah, verses)
                      }}
                      aria-label={playingSurah === group.surah ? `Stop playing ${group.name.english}` : `Play ${group.name.english}`}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-accent text-accent hover:bg-accent hover:text-accent-foreground transition-colors relative z-10"
                    >
                      {playingSurah === group.surah ? (
                        <>
                          {audioLoading ? (
                            <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin block" />
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                              <rect x="3" y="2" width="4" height="12" rx="1" />
                              <rect x="9" y="2" width="4" height="12" rx="1" />
                            </svg>
                          )}
                          Playing · Ayah {currentAyah}
                        </>
                      ) : (
                        <>
                          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                            <path d="M3 2.5l10 5.5-10 5.5V2.5z" />
                          </svg>
                          Play Surah
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => navigate(`/app/quran/tafsir/${group.surah}`)}
                      aria-label={`Read tafsir for ${group.name.english}`}
                      className="mt-2 ml-2 inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-border text-muted-foreground hover:bg-muted transition-colors relative z-10"
                    >
                      Read Tafsir
                    </button>
                  </div>
                )}

                {/* Continuous flowing text for this group on this page */}
                <p className="mushaf-text" lang="ar">
                  {group.ayahs.map((ayah) => {
                    if (ayah.isBismillah) {
                      return (
                        <span key={`bismillah-${ayah.surah}`} className="mushaf-bismillah">
                          {ayah.arabic}
                        </span>
                      )
                    }

                    return (
                      <span key={`${ayah.surah}-${ayah.ayah}`}>
                        {ayah.arabic}{' '}
                        <span
                          role="button"
                          tabIndex={0}
                          className="verse-marker"
                          aria-label={`Verse ${ayah.ayah} of ${group.name?.english ?? `Surah ${ayah.surah}`}. Tap for details.`}
                          onClick={() => {
                            setSelectedAyah(ayah)
                            setSelectedSurahName(group.name?.english)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              setSelectedAyah(ayah)
                              setSelectedSurahName(group.name?.english)
                            }
                          }}
                        >
                          {toArabicNumeral(ayah.ayah)}
                        </span>{' '}
                      </span>
                    )
                  })}
                </p>
              </div>
            ))}

            {/* Last page indicator */}
            {currentPage === totalPages - 1 && (
              <div className="text-center py-4 text-sm text-muted-foreground">
                {isJuzMode 
                  ? `End of Juz ${juzNumber}` 
                  : `End of ${SURAH_NAMES[surahNumber]?.english ?? `Surah ${surahNumber}`}`}
              </div>
            )}
          </div>

          {/* Page number footer */}
          <div className="mushaf-page-footer">
            {toArabicNumeral(currentPage + 1)}
          </div>
        </div>
      </div>

      {/* Navigation controls - RTL: Next is on the left side */}
      <div className="flex items-center justify-between mt-4 gap-2" dir="rtl">
        <button
          onClick={nextPage}
          disabled={currentPage === totalPages - 1}
          className="flex items-center gap-1 px-4 py-2.5 rounded-lg bg-muted text-sm font-medium disabled:opacity-30 transition-opacity active:scale-95"
          aria-label="Next page"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M10 3L5 8l5 5" />
          </svg>
          Next
        </button>

        <span className="text-sm font-medium text-muted-foreground tabular-nums" dir="ltr">
          {toArabicNumeral(currentPage + 1)} / {toArabicNumeral(totalPages)}
        </span>

        <button
          onClick={prevPage}
          disabled={currentPage === 0}
          className="flex items-center gap-1 px-4 py-2.5 rounded-lg bg-muted text-sm font-medium disabled:opacity-30 transition-opacity active:scale-95"
          aria-label="Previous page"
        >
          Previous
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 3l5 5-5 5" />
          </svg>
        </button>
      </div>

      <AyahDetailSheet
        ayah={selectedAyah}
        surahName={selectedSurahName}
        onClose={() => setSelectedAyah(null)}
      />
      </>
      )}
    </>
  )
}
