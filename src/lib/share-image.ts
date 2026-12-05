import { toBlob } from 'html-to-image'

interface ShareImageOptions {
  filename: string
  title?: string
  text?: string
}

/**
 * Captures `node` to a PNG and sends it through the Web Share API's file
 * support. Falls back to a text-only share, then to a plain download, for
 * browsers/contexts that don't support sharing files (desktop Safari,
 * non-secure contexts, etc).
 */
export async function shareNodeAsImage(node: HTMLElement, opts: ShareImageOptions): Promise<void> {
  const blob = await toBlob(node, { pixelRatio: 2, cacheBust: true })
  if (!blob) throw new Error('Could not render share card')

  const file = new File([blob], opts.filename, { type: 'image/png' })

  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: opts.title, text: opts.text })
    return
  }

  if (navigator.share) {
    await navigator.share({ title: opts.title, text: opts.text })
    return
  }

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = opts.filename
  a.click()
  URL.revokeObjectURL(url)
}
