import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback } from 'react'
import { db, type ZakatObligationRecord } from '@/lib/db'
import { calculateZakat } from '@/lib/zakat'

function todayISO(): string {
  return new Date().toLocaleDateString('sv-SE')
}

export type ZakatAssets = ZakatObligationRecord['assets']

/**
 * Zakat is local-only for now (never auto-synced) given its financial
 * sensitivity — see plans/sabeel-four-pillar-redesign.md Phase 3.
 */
export function useZakatObligation() {
  const obligation = useLiveQuery(
    () => db.zakatObligations.where('status').equals('open').first(),
    [],
    undefined,
  )

  const save = useCallback(
    async (fields: {
      haulStartDate: string
      nisabStandard: 'gold' | 'silver'
      currency: string
      assets: ZakatAssets
      nisabThreshold: number
    }) => {
      const now = new Date().toISOString()
      const { obligationTotal } = calculateZakat({
        cash: fields.assets.cash,
        goldSilverValue: fields.assets.goldSilverValue,
        businessInventory: fields.assets.businessInventory,
        nisabThreshold: fields.nisabThreshold,
      })

      if (obligation?.id) {
        await db.zakatObligations.update(obligation.id, {
          haulStartDate: fields.haulStartDate,
          nisabStandard: fields.nisabStandard,
          nisabThreshold: fields.nisabThreshold,
          currency: fields.currency,
          assets: fields.assets,
          obligationTotal,
          updatedAt: now,
        })
      } else {
        const record: ZakatObligationRecord = {
          haulStartDate: fields.haulStartDate,
          nisabStandard: fields.nisabStandard,
          nisabThreshold: fields.nisabThreshold,
          currency: fields.currency,
          assets: fields.assets,
          obligationTotal,
          payments: [],
          status: 'open',
          createdAt: now,
          updatedAt: now,
        }
        await db.zakatObligations.add(record)
      }
    },
    [obligation],
  )

  const addPayment = useCallback(
    async (amount: number, note?: string) => {
      if (!obligation?.id || amount <= 0) return
      const payment = { amount, date: todayISO(), note }
      await db.zakatObligations.update(obligation.id, {
        payments: [...obligation.payments, payment],
        updatedAt: new Date().toISOString(),
      })
    },
    [obligation],
  )

  return { obligation, save, addPayment }
}
