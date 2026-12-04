import { useEffect, useState } from 'react'
import { useZakatObligation } from '@/hooks/useZakatObligation'
import { calculateZakat, totalPaid, getHaulDueDate, daysUntil, NISAB_GOLD_GRAMS, NISAB_SILVER_GRAMS, CURRENCIES } from '@/lib/zakat'

function todayISO(): string {
  return new Date().toLocaleDateString('sv-SE')
}

function formatMoney(value: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value)
  } catch {
    return `${currency} ${value.toFixed(2)}`
  }
}

export function ZakatPage() {
  const { obligation, save, addPayment } = useZakatObligation()

  const [nisabStandard, setNisabStandard] = useState<'gold' | 'silver'>('silver')
  const [currency, setCurrency] = useState('USD')
  const [savings, setSavings] = useState('')
  const [nisabThreshold, setNisabThreshold] = useState('')
  const [paymentAmount, setPaymentAmount] = useState('')
  const [hydrated, setHydrated] = useState(false)

  // Hydrate the form once from the saved obligation (not on every live-query tick,
  // so it doesn't stomp on in-progress edits).
  useEffect(() => {
    if (obligation && !hydrated) {
      setNisabStandard(obligation.nisabStandard)
      setCurrency(obligation.currency)
      setSavings(String(obligation.assets.cash || ''))
      setNisabThreshold(String(obligation.nisabThreshold || ''))
      setHydrated(true)
    }
  }, [obligation, hydrated])

  const result = calculateZakat({
    cash: Number(savings) || 0,
    goldSilverValue: 0,
    businessInventory: 0,
    nisabThreshold: Number(nisabThreshold) || 0,
  })

  async function handleSave() {
    await save({
      haulStartDate: obligation?.haulStartDate ?? todayISO(),
      nisabStandard,
      currency,
      nisabThreshold: Number(nisabThreshold) || 0,
      assets: {
        cash: Number(savings) || 0,
        goldSilverValue: 0,
        businessInventory: 0,
      },
    })
  }

  async function handleAddPayment() {
    const amount = Number(paymentAmount)
    if (amount > 0) {
      await addPayment(amount)
      setPaymentAmount('')
    }
  }

  const paid = obligation ? totalPaid(obligation.payments) : 0
  const dueDate = obligation ? getHaulDueDate(obligation.haulStartDate) : null
  const remaining = dueDate ? daysUntil(dueDate) : null
  const progressPct = obligation && obligation.obligationTotal > 0
    ? Math.min(100, Math.round((paid / obligation.obligationTotal) * 100))
    : 0

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-[1.625rem] font-semibold text-foreground tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>Zakat</h1>
        <p className="text-sm text-muted-foreground">This year's obligation</p>
      </header>

      {/* Obligation — top, live, always the first thing you see */}
      <div
        className="rounded-[2rem] p-6 text-white shadow-xl"
        style={{ background: 'linear-gradient(155deg, #e0b02a, #b8860f)' }}
      >
        <p className="text-[11px] font-bold uppercase tracking-wide opacity-75">
          {result.isObligated ? 'Estimated obligation' : 'Below nisab — not currently obligated'}
        </p>
        <p className="text-3xl font-extrabold tabular-nums mt-1">
          {formatMoney(result.obligationTotal, currency)}
        </p>
        <p className="text-xs opacity-85 mt-2">2.5% of savings above nisab</p>
      </div>

      {/* The one input that drives the calculation */}
      <div className="rounded-2xl bg-background-raised p-4 space-y-2 shadow-sm">
        <label className="block">
          <span className="text-sm font-semibold text-foreground">Your total savings</span>
          <input
            type="number"
            inputMode="decimal"
            value={savings}
            onChange={(e) => setSavings(e.target.value)}
            placeholder="0"
            autoFocus
            className="mt-2 w-full rounded-xl bg-muted px-3 py-2.5 text-lg text-foreground"
          />
        </label>
      </div>

      <button
        onClick={handleSave}
        className="w-full rounded-full py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90 shadow-lg"
        style={{ backgroundColor: 'var(--color-pillar-zakat)' }}
      >
        {obligation ? 'Update' : 'Save'}
      </button>

      {/* Compact, secondary settings — needed for a correct number, kept out of the way */}
      <details className="rounded-2xl bg-background-raised p-3 shadow-sm">
        <summary className="text-xs font-semibold text-muted-foreground cursor-pointer">
          Nisab & currency settings
        </summary>
        <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              Nisab standard ({nisabStandard === 'silver' ? `${NISAB_SILVER_GRAMS}g silver` : `${NISAB_GOLD_GRAMS}g gold`})
            </span>
            <div className="flex rounded-full bg-muted p-0.5 shrink-0">
              {(['silver', 'gold'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setNisabStandard(s)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition-colors ${
                    nisabStandard === s ? 'text-white' : 'text-muted-foreground'
                  }`}
                  style={nisabStandard === s ? { backgroundColor: 'var(--color-pillar-zakat)' } : undefined}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="text-xs text-muted-foreground">Currency</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.code} — {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-muted-foreground">Today's nisab value ({currency})</span>
            <input
              type="number"
              inputMode="decimal"
              value={nisabThreshold}
              onChange={(e) => setNisabThreshold(e.target.value)}
              placeholder="No live price feed yet — enter it yourself"
              className="mt-1 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground"
            />
          </label>
        </div>
      </details>

      {/* Education — visible, not hidden behind a click */}
      <div className="rounded-2xl bg-background-raised p-4 space-y-3 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-foreground">What is Zakat?</p>
          <p className="text-xs text-muted-foreground leading-relaxed mt-1">
            Zakat is one of the five pillars of Islam — a mandatory act of worship,
            not charity in the ordinary sense. Muslims whose wealth stays above the
            nisab threshold for a full lunar year (haul) give 2.5% of that wealth,
            restricted to the eight recipient categories named in the Quran (9:60).
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Zakat vs. Sadaqah</p>
          <p className="text-xs text-muted-foreground leading-relaxed mt-1">
            Zakat is obligatory, fixed at 2.5%, and only due once you're above nisab
            for a full year. Sadaqah is voluntary — any amount, at any time, to
            anyone, including your own family.
          </p>
        </div>
      </div>

      {/* Payment plan — secondary, only once an obligation is saved */}
      {obligation && obligation.obligationTotal > 0 && (
        <div className="rounded-2xl bg-background-raised p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Payment plan</p>
            {remaining !== null && (
              <span className="text-[11px] text-muted-foreground">
                Haul due {dueDate} · {remaining}d left
              </span>
            )}
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${progressPct}%`, backgroundColor: 'var(--color-pillar-zakat)' }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Paid {formatMoney(paid, obligation.currency)} of {formatMoney(obligation.obligationTotal, obligation.currency)}
          </p>
          <div className="flex gap-2">
            <input
              type="number"
              inputMode="decimal"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder="Amount paid"
              className="flex-1 rounded-xl bg-muted px-3 py-2 text-sm text-foreground"
            />
            <button
              onClick={handleAddPayment}
              className="rounded-full px-4 py-2 text-sm font-semibold text-white"
              style={{ backgroundColor: 'var(--color-pillar-zakat)' }}
            >
              Log payment
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
