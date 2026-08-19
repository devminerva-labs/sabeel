import { useCallback, useEffect, useState } from 'react'
import {
  isPushSupported,
  needsIosInstallForPush,
  subscribeToPush,
  unsubscribeFromPush,
  getCurrentPushSubscriptionEndpoint,
} from '@/lib/push'

export function usePushNotifications(userId?: string | null) {
  const [subscribed, setSubscribed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    getCurrentPushSubscriptionEndpoint().then((endpoint) => {
      if (!cancelled) setSubscribed(endpoint !== null)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const enable = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    setError(null)
    const result = await subscribeToPush(userId)
    if (result.ok) {
      setSubscribed(true)
    } else {
      setError(result.error)
    }
    setLoading(false)
  }, [userId])

  const disable = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    await unsubscribeFromPush(userId)
    setSubscribed(false)
    setLoading(false)
  }, [userId])

  return {
    supported: isPushSupported(),
    needsIosInstall: needsIosInstallForPush(),
    subscribed,
    loading,
    error,
    enable,
    disable,
  }
}
