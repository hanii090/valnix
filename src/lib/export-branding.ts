export type PlanTier = 'Free' | 'Starter' | 'Pro'

export function normalizePlanTier(input: unknown): PlanTier {
  const s = String(input || '').toLowerCase()
  if (s === 'starter') return 'Pro' // legacy mapping
  if (s === 'pro') return 'Pro'
  if (s === 'starter') return 'Starter'
  if (s === 'business' || s === 'plus') return 'Pro'
  return 'Free'
}

export function getExportOptionsForPlan(plan: PlanTier) {
  const isFree = plan === 'Free'
  const includeBranding = process.env.NEXT_PUBLIC_EXPORT_INCLUDE_BRANDING !== 'false'
  const watermark = process.env.NEXT_PUBLIC_EXPORT_WATERMARK
    ? process.env.NEXT_PUBLIC_EXPORT_WATERMARK === 'true'
    : isFree
  const watermarkText = process.env.NEXT_PUBLIC_EXPORT_WATERMARK_TEXT
    || (isFree ? 'Valnix Free • Upgrade for watermark-free exports' : undefined)

  return {
    pdf: {
      includeBranding,
      watermark,
      watermarkText,
    },
    word: {
      includeBranding,
    },
  }
}
