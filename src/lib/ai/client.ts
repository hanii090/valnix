// Unified AI client abstraction (initial pass)
// Wraps existing streaming and non-streaming helpers; future: pluggable providers.

import { streamingResponse } from '../openrouter'
import { getAIResponse } from '../getAIResponse'

export interface AIClient {
  stream: typeof streamingResponse
  respond: typeof getAIResponse
}

export const aiClient: AIClient = {
  stream: streamingResponse,
  respond: getAIResponse
}

export { streamingResponse, getAIResponse }
