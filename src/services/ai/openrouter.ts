import { AIService, AIServiceConfig, AIResponse, AIError } from './types';

export class OpenRouterService implements AIService {
  private config: AIServiceConfig;
  private retryDelay = 1000; // ms

  constructor(config: AIServiceConfig) {
    this.config = config;
  }

  private async makeRequest(prompt: string): Promise<Response> {
    return fetch(this.config.baseURL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({
        prompt,
        max_tokens: 1000,
        temperature: 0.7
      })
    });
  }

  private async retryRequest(prompt: string, attempts = 0): Promise<AIResponse> {
    try {
      const response = await this.makeRequest(prompt);
      
      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        content: data.choices[0].text,
        metadata: {
          model: data.model,
          tokens: data.usage.total_tokens,
          timestamp: Date.now()
        }
      };
    } catch (error) {
      if (attempts < this.config.maxRetries) {
        await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        return this.retryRequest(prompt, attempts + 1);
      }
      throw error;
    }
  }

  async generate(prompt: string): Promise<AIResponse> {
    return this.retryRequest(prompt);
  }

  async generateWithTemplate(templateId: string, params: Record<string, string>): Promise<AIResponse> {
    // TODO: Implement template loading and parameter substitution
    const template = await this.loadTemplate(templateId);
    const prompt = this.substituteParameters(template, params);
    return this.generate(prompt);
  }

  validateResponse(response: AIResponse): boolean {
    return Boolean(
      response &&
      response.content &&
      response.metadata &&
      response.metadata.model &&
      response.metadata.tokens > 0
    );
  }

  private async loadTemplate(templateId: string): Promise<string> {
    // TODO: Implement template loading from prompts directory
    throw new Error('Template loading not implemented');
  }

  private substituteParameters(template: string, params: Record<string, string>): string {
    return template.replace(/\${(\w+)}/g, (_, key) => params[key] || '');
  }
}
