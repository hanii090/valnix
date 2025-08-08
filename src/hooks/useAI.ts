import { useState, useCallback, useMemo } from 'react';
import { OpenRouterService } from '@/services/ai/openrouter';
import type { AIResponse, AIError } from '@/services/ai/types';

// This should be configured from environment variables - no mock fallback
const aiConfig = {
  apiKey: process.env.NEXT_PUBLIC_OPENROUTER_API_KEY || '',
  baseURL: process.env.NEXT_PUBLIC_OPENROUTER_BASE_URL || '',
  maxRetries: 3,
  timeout: 30000,
};

export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AIError | null>(null);

  const aiService = useMemo(() => new OpenRouterService(aiConfig), []);

  const generateResponse = useCallback(async (prompt: string): Promise<AIResponse | null> => {
    setLoading(true);
    setError(null);

    try {
  const response = await aiService.generate(prompt);
      
      if (!aiService.validateResponse(response)) {
        throw new Error('Invalid AI response');
      }

      return response;
    } catch (err) {
      const error: AIError = {
        code: 'AI_ERROR',
        message: err instanceof Error ? err.message : 'Unknown error occurred',
        timestamp: Date.now(),
      };
      setError(error);
      return null;
    } finally {
      setLoading(false);
    }
  }, [aiService]);

  const generateFromTemplate = useCallback(async (
    templateId: string,
    params: Record<string, string>
  ): Promise<AIResponse | null> => {
    setLoading(true);
    setError(null);

    try {
  const response = await aiService.generateWithTemplate(templateId, params);
      
      if (!aiService.validateResponse(response)) {
        throw new Error('Invalid AI response');
      }

      return response;
    } catch (err) {
      const error: AIError = {
        code: 'TEMPLATE_ERROR',
        message: err instanceof Error ? err.message : 'Unknown error occurred',
        timestamp: Date.now(),
      };
      setError(error);
      return null;
    } finally {
      setLoading(false);
    }
  }, [aiService]);

  return {
    generateResponse,
    generateFromTemplate,
    loading,
    error,
  };
}
