import { getAIResponse } from './getAIResponse'

export async function runBusinessPlan(input: string, quality: 'quick' | 'standard' | 'comprehensive' = 'standard') {
  return getAIResponse('business-plan', input, quality)
}
