import { toBlob } from 'html-to-image'

interface ShareImageOptions {
  filename: string
  title?: string
  text?: string
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/**
 * Captures `node` to a PNG and sends it through the Web Share API's file
 * support. Falls back to a text-only share, then to a plain download, for
 * browsers/contexts that don't support sharing files (desktop Safari,
 * non-secure contexts, etc).
 *
 * navigator.share() requires a live user-activation gesture, and toBlob()
 * itself takes real async time — on strict browsers (notably WebKit) that
 * can be enough for the activation to have expired by the time we call
 * share(), which rejects with NotAllowedError rather than AbortError (user
 * cancel). Treat that the same as "can't share here": fall back to a
 * download rather than leaving the user with no visible result.
 */
export async function shareNodeAsImage(node: HTMLElement, opts: ShareImageOptions): Promise<void> {
  const blob = await toBlob(node, { pixelRatio: 2, cacheBust: true })
  if (!blob) throw new Error('Could not render share card')

  const file = new File([blob], opts.filename, { type: 'image/png' })

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: opts.title, text: opts.text })
      return
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return // user cancelled — not an error
      downloadBlob(blob, opts.filename)
      return
    }
  }

  if (navigator.share) {
    try {
      await navigator.share({ title: opts.title, text: opts.text })
      return
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return
      downloadBlob(blob, opts.filename)
      return
    }
  }

  downloadBlob(blob, opts.filename)
}
