import { describe, it, expect } from 'vitest'
import { excerptTafsir } from '@/components/TafsirText'

describe('excerptTafsir', () => {
  it('returns short text untouched, not truncated', () => {
    const result = excerptTafsir('A short tafsir.', 200)
    expect(result).toEqual({ excerpt: 'A short tafsir.', truncated: false })
  })

  it('cuts at a sentence boundary when one exists near the limit', () => {
    const text =
      'This is the first sentence of the tafsir, explaining the context. This is a second sentence that goes on for a while and pushes well past the excerpt length limit we have configured for this test case.'
    const result = excerptTafsir(text, 80)
    expect(result.truncated).toBe(true)
    expect(result.excerpt.endsWith('.')).toBe(true)
    expect(result.excerpt.length).toBeLessThan(text.length)
  })

  it('falls back to a whole-word cut with an ellipsis when no sentence boundary is near the limit', () => {
    const text = 'Onelongwordwithnospacesanywherenearthelimitmakesasentenceboundaryimpossibletofindwithinrange and then normal words continue after that point for a while.'
    const result = excerptTafsir(text, 40)
    expect(result.truncated).toBe(true)
    expect(result.excerpt.endsWith('…')).toBe(true)
  })

  it('never returns an excerpt longer than the original text', () => {
    const text = 'Exactly twenty chars.'
    const result = excerptTafsir(text, text.length)
    expect(result).toEqual({ excerpt: text, truncated: false })
  })
})
