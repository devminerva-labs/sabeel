import { useCallback, useRef, useState } from 'react'
import { ShareCard, type ShareCardVariant } from '@/components/share/ShareCard'
import { shareNodeAsImage } from '@/lib/share-image'

interface ShareOptions {
  filename: string
  title?: string
  text?: string
}

/**
 * Renders a ShareCard offscreen (off-canvas, not display:none — html-to-image
 * needs real layout to capture), waits a frame so fonts/layout settle, then
 * captures and shares it. `portal` must be rendered once by the caller;
 * `share` can be called from any button.
 */
export function useShareCard() {
  const [variant, setVariant] = useState<ShareCardVariant | null>(null)
  const [sharing, setSharing] = useState(false)
  const nodeRef = useRef<HTMLDivElement>(null)

  const share = useCallback(async (v: ShareCardVariant, opts: ShareOptions) => {
    setSharing(true)
    setVariant(v)
    // Two rAFs: one to commit the new variant, one to let layout/fonts settle.
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
    try {
      if (nodeRef.current) {
        await shareNodeAsImage(nodeRef.current, opts)
      }
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') {
        console.error('Failed to share card', err)
      }
    } finally {
      setSharing(false)
      setVariant(null)
    }
  }, [])

  const portal = variant ? (
    <div style={{ position: 'fixed', top: 0, left: -9999, pointerEvents: 'none' }} aria-hidden="true">
      <div ref={nodeRef}>
        <ShareCard variant={variant} />
      </div>
    </div>
  ) : null

  return { share, sharing, portal }
}
