import { getAIResponse } from './getAIResponse'

export async function runPlanComparator(input: string, quality: 'quick' | 'standard' | 'comprehensive' = 'standard') {
  return getAIResponse('plan-comparator', input, quality)
}
