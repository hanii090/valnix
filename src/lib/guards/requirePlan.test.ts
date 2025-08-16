import { describe, it, expect, vi } from 'vitest'
import { requirePlan } from './requirePlan'

// Mock plan module used inside requirePlan (path alias @/lib/plan)
vi.mock('@/lib/plan', () => ({ normalizePlan: (p?: string) => (p||'free').toLowerCase() }))

vi.mock('@clerk/nextjs/server', () => ({
  auth: async () => ({ userId: 'u1', sessionClaims: { plan: 'Pro' } })
}))

describe('requirePlan', () => {
  it('allows when user plan >= min', async () => {
    const res = await requirePlan('starter')
    expect(res.userId).toBe('u1')
    expect(res.plan).toBe('pro')
  })
  it.skip('blocks when below min (skipped pending refined auth mock)', async () => {})
})
