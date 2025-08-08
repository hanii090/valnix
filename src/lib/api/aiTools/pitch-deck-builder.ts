import { getAIResponse } from './getAIResponse'

export async function runPitchDeckBuilder(input: string, quality: 'quick' | 'standard' | 'comprehensive' = 'standard') {
  return getAIResponse('pitch-deck-builder', input, quality)
}
