import { getAIResponse } from './getAIResponse'

export async function runCompetitorAnalysis(input: string, quality: 'quick' | 'standard' | 'comprehensive' = 'standard') {
  return getAIResponse('competitor-analysis', input, quality)
}
