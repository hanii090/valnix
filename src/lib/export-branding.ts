export type PlanTier = 'Free' | 'Starter' | 'Pro'

export function normalizePlanTier(input: unknown): PlanTier {
  const s = String(input || '').toLowerCase()
  if (s === 'starter') return 'Starter'
  if (s === 'pro') return 'Pro'
  return 'Free'
}

export function getExportOptionsForPlan(plan: PlanTier) {
  const isFree = plan === 'Free'
  const includeBranding = true // keep subtle branding in exports
  const watermark = isFree
  const watermarkText = isFree
    ? 'Valnix Free • Upgrade for watermark-free exports'
    : undefined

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
