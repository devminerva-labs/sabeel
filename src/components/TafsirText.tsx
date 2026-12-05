import { useState } from 'react'

interface TafsirTextProps {
  text: string
  className?: string
}

const EXCERPT_LENGTH = 200

/** Cuts at the nearest sentence boundary within maxLength, falling back to a
 *  whole-word cut. Tafsir entries are often a full essay (asbab al-nuzul,
 *  hadith chains, cross-references) — showing all of it by default is the
 *  "wall of text" problem; this keeps the excerpt readable as a sentence
 *  rather than an arbitrary character cutoff. */
export function excerptTafsir(text: string, maxLength: number): { excerpt: string; truncated: boolean } {
  const trimmed = text.trim()
  if (trimmed.length <= maxLength) return { excerpt: trimmed, truncated: false }

  const slice = trimmed.slice(0, maxLength)
  const lastSentenceEnd = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '))
  if (lastSentenceEnd > maxLength * 0.4) {
    return { excerpt: trimmed.slice(0, lastSentenceEnd + 1), truncated: true }
  }

  const lastSpace = slice.lastIndexOf(' ')
  const cut = lastSpace > 0 ? slice.slice(0, lastSpace) : slice
  return { excerpt: `${cut.trimEnd()}…`, truncated: true }
}

/** Same verified tafsir content either way — collapsed to a short, readable
 *  excerpt by default, full text available on demand. See
 *  plans/remaining-work-punch-list.md and the tafsir source verification
 *  in tafsir.api.ts for why the content itself isn't being shortened. */
export function TafsirText({ text, className = '' }: TafsirTextProps) {
  const [expanded, setExpanded] = useState(false)
  const { excerpt, truncated } = excerptTafsir(text, EXCERPT_LENGTH)

  return (
    <div>
      <p className={`whitespace-pre-line ${className}`}>{expanded || !truncated ? text : excerpt}</p>
      {truncated && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-1.5 text-xs font-semibold text-accent hover:underline"
        >
          {expanded ? 'Show less' : 'Read full tafsir →'}
        </button>
      )}
    </div>
  )
}
