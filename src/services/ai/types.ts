export interface AIServiceConfig {
  apiKey: string;
  baseURL: string;
  maxRetries: number;
  timeout: number;
}

export interface AIResponse {
  content: string;
  metadata: {
    model: string;
    tokens: number;
    timestamp: number;
  };
}

export interface AIError {
  code: string;
  message: string;
  timestamp: number;
}

export interface AIPromptTemplate {
  id: string;
  template: string;
  parameters: string[];
}

export interface AIService {
  generate(prompt: string): Promise<AIResponse>;
  generateWithTemplate(templateId: string, params: Record<string, string>): Promise<AIResponse>;
  validateResponse(response: AIResponse): boolean;
}
