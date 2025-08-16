import { describe, it, expect, vi } from 'vitest'
import * as usage from './usage'

// Mock supabase interactions
vi.mock('./supabase', () => {
  const chain = {
    select: () => chain,
    eq: () => chain,
    single: () => Promise.resolve({ data: { plan_name: 'Pro' } }),
  }
  return {
    supabase: { from: () => chain },
    supabaseAdmin: { from: () => ({ insert: () => Promise.resolve({}), rpc: () => Promise.resolve({}) }) }
  }
})

vi.mock('./plan', async (orig) => {
  const actual = await orig() as Record<string, unknown>
  return {
    ...actual,
    getDailyQuota: () => 50,
    normalizePlan: (p?: string) => (p || 'free').toLowerCase()
  }
})

vi.mock('./constants', () => ({
  getUiPlan: () => ({ toolsAccess: 3, allowedTools: ['competitor-analysis','idea-refiner','pitch-generator'] })
}))

describe('usage helpers', () => {
  it('checkUsageLimit returns expected shape', async () => {
    const res = await usage.checkUsageLimit('user1')
    expect(res.canUse).toBe(true)
    expect(res.dailyLimit).toBe(50)
    expect(res.allowedTools.length).toBeGreaterThan(0)
  })
})
