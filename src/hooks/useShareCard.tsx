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
 * needs real layout to capture), waits one frame so the commit lands, then
 * captures and shares it. `portal` must be rendered once by the caller;
 * `share` can be called from any button.
 *
 * Only one rAF, not more: navigator.share() needs a live user-activation
 * gesture, which strict browsers (WebKit) can expire quickly, and toBlob()
 * itself already costs real time on top of this wait — see the fallback
 * handling in share-image.ts for what happens if that activation is gone
 * by the time we call it.
 */
export function useShareCard() {
  const [variant, setVariant] = useState<ShareCardVariant | null>(null)
  const [sharing, setSharing] = useState(false)
  const nodeRef = useRef<HTMLDivElement>(null)

  const share = useCallback(async (v: ShareCardVariant, opts: ShareOptions) => {
    setSharing(true)
    setVariant(v)
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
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
