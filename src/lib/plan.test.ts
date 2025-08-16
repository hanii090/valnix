// If vitest types not yet installed, this file will error; ensure devDependency and tsconfig types include 'vitest'.
import { describe, it, expect } from 'vitest'
import { normalizePlan, getDailyQuota, PLANS } from './plan'

describe('plan helpers', () => {
  it('normalizes legacy names', () => {
    expect(normalizePlan('PLUS')).toBe('pro')
    // business legacy tier collapses into pro
    expect(normalizePlan('business')).toBe('pro')
  })
  it('returns free on invalid', () => {
    expect(normalizePlan(undefined as unknown as string)).toBe('free')
    expect(normalizePlan('unknown')).toBe('free')
  })
  it('daily quota matches definition', () => {
    for (const key of Object.keys(PLANS) as (keyof typeof PLANS)[]) {
      expect(getDailyQuota(key)).toBe(PLANS[key].quota.generationsPerDay)
    }
  })
})
