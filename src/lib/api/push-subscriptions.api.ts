import { supabase } from '@/lib/supabase/client'

interface PushSubscriptionInput {
  userId: string
  endpoint: string
  p256dh: string
  authKey: string
  latitude: number
  longitude: number
  calculationMethod: string
  timezone: string
}

export async function upsertPushSubscription(input: PushSubscriptionInput): Promise<void> {
  if (!supabase) return

  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      user_id: input.userId,
      endpoint: input.endpoint,
      p256dh: input.p256dh,
      auth_key: input.authKey,
      latitude: input.latitude,
      longitude: input.longitude,
      calculation_method: input.calculationMethod,
      timezone: input.timezone,
    },
    { onConflict: 'endpoint' },
  )

  if (error) {
    console.error('[push] subscription upsert failed:', error.message)
  }
}

export async function deletePushSubscription(userId: string, endpoint: string): Promise<void> {
  if (!supabase) return

  const { error } = await supabase.from('push_subscriptions').delete().eq('user_id', userId).eq('endpoint', endpoint)

  if (error) {
    console.error('[push] subscription delete failed:', error.message)
  }
}
