"use client"

export function usePlan() {
  return {
    planName: 'free',
    loading: false,
    dailyLimit: 9999,
    remaining: 9999,
    allowedTools: [],
    toolsAccess: 0,
    today: 0,
    weekTotal: 0,
    isToolAllowed: () => true,
    refresh: async () => {}
  }
}
