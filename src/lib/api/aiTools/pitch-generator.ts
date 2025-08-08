import { getAIResponse } from './getAIResponse'

export async function runPitchGenerator(input: string, quality: 'quick' | 'standard' | 'comprehensive' = 'standard') {
  return getAIResponse('pitch-generator', input, quality)
}
