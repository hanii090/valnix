"use client"

import { useSearchParams } from 'next/navigation'

export function PricingUpgradeBanner() {
  const sp = useSearchParams()
  const upgradeIntent = sp.get('upgrade') === '1'
  const redirectUrl = sp.get('redirect_url') || undefined
  if (!upgradeIntent) return null
  return (
    <div className="mb-6 p-4 rounded-lg border bg-amber-50/60 border-amber-200 text-amber-800">
      <p className="text-sm">
        This feature requires a paid plan. Choose a plan below to continue.
        {redirectUrl ? (
          <span className="ml-1 text-amber-700">We&apos;ll bring you back to {redirectUrl} after checkout.</span>
        ) : null}
      </p>
    </div>
  )
}
