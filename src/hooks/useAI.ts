// Deprecated helper in favor of useAIStream and server routes.
export function useAI() {
  return {
    generateResponse: async () => null,
    generateFromTemplate: async () => null,
    loading: false,
    error: null,
  }
}
