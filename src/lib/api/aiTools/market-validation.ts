import { getAIResponse } from './getAIResponse'

export async function runMarketValidation(input: string, quality: 'quick' | 'standard' | 'comprehensive' = 'standard') {
  return getAIResponse('market-validation', input, quality)
}
