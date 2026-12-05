import { getSavedCoordinates, getSavedCalculationMethod } from '@/lib/prayer-times'
import { upsertPushSubscription, deletePushSubscription } from '@/lib/api/push-subscriptions.api'

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined

export type SubscribeResult = { ok: true } | { ok: false; error: string }

export function isPushSupported(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

function isStandaloneDisplay(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean }
  return window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true
}

/** iOS Safari only allows Web Push once the PWA is installed to the Home
 *  Screen — see plans/sabeel-four-pillar-redesign.md Phase 0a v2. */
export function needsIosInstallForPush(): boolean {
  return isIos() && !isStandaloneDisplay()
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export async function getCurrentPushSubscriptionEndpoint(): Promise<string | null> {
  if (!isPushSupported()) return null
  try {
    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.getSubscription()
    return subscription?.endpoint ?? null
  } catch {
    return null
  }
}

export async function subscribeToPush(userId: string): Promise<SubscribeResult> {
  if (!VAPID_PUBLIC_KEY) {
    return { ok: false, error: 'Push notifications are not configured for this deployment.' }
  }
  if (!isPushSupported()) {
    return { ok: false, error: 'Push notifications are not supported on this browser.' }
  }
  if (needsIosInstallForPush()) {
    return { ok: false, error: 'Install Sabeel to your Home Screen first (Share → Add to Home Screen), then enable notifications.' }
  }

  const coords = getSavedCoordinates()
  if (!coords) {
    return { ok: false, error: 'Set your location in Salah settings first — reminders are timed against your local prayer times.' }
  }

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    return { ok: false, error: 'Notification permission was not granted.' }
  }

  const registration = await navigator.serviceWorker.ready
  let subscription = await registration.pushManager.getSubscription()
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as BufferSource,
    })
  }

  const keys = subscription.toJSON().keys
  if (!keys?.p256dh || !keys?.auth) {
    return { ok: false, error: 'Could not read push subscription keys.' }
  }

  await upsertPushSubscription({
    userId,
    endpoint: subscription.endpoint,
    p256dh: keys.p256dh,
    authKey: keys.auth,
    latitude: coords.latitude,
    longitude: coords.longitude,
    calculationMethod: getSavedCalculationMethod(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  })

  return { ok: true }
}

export async function unsubscribeFromPush(userId: string): Promise<void> {
  if (!isPushSupported()) return

  const registration = await navigator.serviceWorker.ready
  const subscription = await registration.pushManager.getSubscription()
  if (!subscription) return

  const endpoint = subscription.endpoint
  await subscription.unsubscribe()
  await deletePushSubscription(userId, endpoint)
}
