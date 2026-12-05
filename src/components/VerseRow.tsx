// Verse-by-Verse reading row: Arabic + translation shown inline (unlike the
// mushaf's continuous-flow page, where translation only appears on tap).
// Copy/Share are real, local actions. Tafsir opens the existing
// AyahDetailSheet (same source of truth as mushaf mode) rather than a
// second tafsir UI. No bookmark-this-ayah or reciter-switcher controls here —
// Sabeel has no per-ayah bookmark or multi-reciter data to back them.
import { useState } from 'react'
import { useShareCard } from '@/hooks/useShareCard'

interface VerseRowAyah {
  surah: number
  ayah: number
  arabic: string
  translation: string
}

interface VerseRowProps {
  ayah: VerseRowAyah
  ayahNumeral: string
  onOpenDetail: () => void
}

function CopyIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function ShareIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  )
}

function BookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z" />
      <path d="M4 5.5v16" />
    </svg>
  )
}

export function VerseRow({ ayah, ayahNumeral, onOpenDetail }: VerseRowProps) {
  const [copied, setCopied] = useState(false)
  const { share: shareCard, portal: sharePortal } = useShareCard()

  async function handleCopy(e: React.MouseEvent) {
    e.stopPropagation()
    const text = `${ayah.arabic}\n\n${ayah.translation}\n\n— Quran ${ayah.surah}:${ayah.ayah}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard API can be denied/unavailable — fail silently, nothing to recover
    }
  }

  async function handleShare(e: React.MouseEvent) {
    e.stopPropagation()
    if (!navigator.share) {
      // No Web Share API at all (e.g. desktop Safari) — clipboard is the
      // better fallback here, not a forced image download.
      await handleCopy(e)
      return
    }
    await shareCard(
      { kind: 'verse', reference: `${ayah.surah}:${ayah.ayah}`, arabic: ayah.arabic, translation: ayah.translation },
      { filename: 'sabeel-verse.png', title: `Quran ${ayah.surah}:${ayah.ayah}`, text: `${ayah.translation}\n\n— Quran ${ayah.surah}:${ayah.ayah}` },
    )
  }

  return (
    <div className="py-6 border-b border-border last:border-0">
      <div className="flex items-center justify-between mb-3.5">
        <span className="text-[13px] font-semibold text-muted-foreground tabular-nums">
          {ayah.surah}:{ayah.ayah}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            onClick={handleCopy}
            aria-label={copied ? 'Copied' : 'Copy verse'}
            className="h-8 w-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <CopyIcon className="h-[18px] w-[18px]" />
          </button>
          <button
            onClick={handleShare}
            aria-label="Share verse"
            className="h-8 w-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <ShareIcon className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      <button onClick={onOpenDetail} className="w-full text-left">
        <p className="font-arabic text-[1.75rem] leading-[2.1] text-right text-foreground mb-3" lang="ar" dir="rtl">
          {ayah.arabic}{' '}
          <span
            className="inline-flex items-center justify-center w-[1.625rem] h-[1.625rem] rounded-full border-[1.5px] text-xs mx-1 align-middle"
            style={{ borderColor: 'var(--color-accent)', color: 'var(--color-accent)', fontFamily: 'var(--font-sans)' }}
          >
            {ayahNumeral}
          </span>
        </p>
        <p className="text-[1.0625rem] leading-relaxed text-foreground mb-3">{ayah.translation}</p>
        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground hover:text-primary transition-colors">
          <BookIcon className="h-4 w-4" />
          Tafsir
        </span>
      </button>
      {sharePortal}
    </div>
  )
}
