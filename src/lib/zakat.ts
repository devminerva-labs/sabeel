export const ZAKAT_RATE = 0.025

// Common currencies for Sabeel's audience — not exhaustive, but covers the
// major Western and Muslim-majority-country currencies. Symbol shown for
// quick scanning; the ISO code is what's actually stored.
export const CURRENCIES: { code: string; symbol: string; label: string }[] = [
  { code: 'USD', symbol: '$', label: 'US Dollar' },
  { code: 'GBP', symbol: '£', label: 'British Pound' },
  { code: 'EUR', symbol: '€', label: 'Euro' },
  { code: 'CAD', symbol: '$', label: 'Canadian Dollar' },
  { code: 'AUD', symbol: '$', label: 'Australian Dollar' },
  { code: 'NGN', symbol: '₦', label: 'Nigerian Naira' },
  { code: 'SAR', symbol: 'ر.س', label: 'Saudi Riyal' },
  { code: 'AED', symbol: 'د.إ', label: 'UAE Dirham' },
  { code: 'QAR', symbol: 'ر.ق', label: 'Qatari Riyal' },
  { code: 'KWD', symbol: 'د.ك', label: 'Kuwaiti Dinar' },
  { code: 'EGP', symbol: 'ج.م', label: 'Egyptian Pound' },
  { code: 'PKR', symbol: '₨', label: 'Pakistani Rupee' },
  { code: 'INR', symbol: '₹', label: 'Indian Rupee' },
  { code: 'BDT', symbol: '৳', label: 'Bangladeshi Taka' },
  { code: 'IDR', symbol: 'Rp', label: 'Indonesian Rupiah' },
  { code: 'MYR', symbol: 'RM', label: 'Malaysian Ringgit' },
  { code: 'TRY', symbol: '₺', label: 'Turkish Lira' },
  { code: 'ZAR', symbol: 'R', label: 'South African Rand' },
]

export const NISAB_GOLD_GRAMS = 87.48
export const NISAB_SILVER_GRAMS = 612.36

export interface ZakatCalculationInput {
  cash: number
  goldSilverValue: number
  businessInventory: number
  /** Manually entered by the user — no live price feed in v1 (see plans/sabeel-four-pillar-redesign.md Phase 3). */
  nisabThreshold: number
}

export interface ZakatCalculationResult {
  totalAssets: number
  isObligated: boolean
  obligationTotal: number
}

export function calculateZakat(input: ZakatCalculationInput): ZakatCalculationResult {
  const totalAssets = input.cash + input.goldSilverValue + input.businessInventory
  const isObligated = input.nisabThreshold > 0 && totalAssets >= input.nisabThreshold
  const obligationTotal = isObligated ? Math.round(totalAssets * ZAKAT_RATE * 100) / 100 : 0
  return { totalAssets, isObligated, obligationTotal }
}

export function totalPaid(payments: { amount: number }[]): number {
  return Math.round(payments.reduce((sum, p) => sum + p.amount, 0) * 100) / 100
}

const LUNAR_YEAR_DAYS = 354

/** The haul (lunar year) completes ~354 days after wealth first crossed nisab. */
export function getHaulDueDate(haulStartDateISO: string): string {
  const start = new Date(haulStartDateISO + 'T00:00:00')
  start.setDate(start.getDate() + LUNAR_YEAR_DAYS)
  return start.toLocaleDateString('sv-SE')
}

export function daysUntil(dateISO: string): number {
  const target = new Date(dateISO + 'T00:00:00')
  const now = new Date()
  return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
}
