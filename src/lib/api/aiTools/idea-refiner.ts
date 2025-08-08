import { getAIResponse } from './getAIResponse'

export async function runIdeaRefiner(input: string, quality: 'quick' | 'standard' | 'comprehensive' = 'standard') {
  return getAIResponse('idea-refiner', input, quality)
}
