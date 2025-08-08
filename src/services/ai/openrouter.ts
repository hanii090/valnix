import { AIService, AIServiceConfig, AIResponse } from './types';
import templates from './prompts/business-templates.json';

export class OpenRouterService implements AIService {
  private config: AIServiceConfig;
  private retryDelay = 1000; // ms

  constructor(config: AIServiceConfig) {
    this.config = config;
  }

  private async makeRequest(prompt: string): Promise<Response> {
    // If missing config, return a mocked Response-like object to avoid runtime failures in Phase 1
    if (!this.config.baseURL || !this.config.apiKey) {
      const mocked = {
        ok: true,
        json: async () => ({
          model: 'mock-openrouter',
          usage: { total_tokens: Math.min(400 + Math.floor(prompt.length / 4), 1200) },
          choices: [
            { text: `Mocked AI response for prompt:\n\n${prompt.slice(0, 2000)}\n\n(This is a placeholder. Configure OPENROUTER env to get real outputs.)` },
          ],
        }),
        statusText: 'OK',
      } as unknown as Response;
      return mocked;
    }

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
    // Load from imported JSON (bundled at build time)
    const record = (templates as unknown as Record<string, { template: string }>)[templateId];
    if (record?.template) return record.template;

    // Fallback: try id lookup by key equality
  const maybe = Object.values(templates as Record<string, { id: string; template: string }>).find((t) => t.id === templateId);
    if (maybe?.template) return maybe.template;

    throw new Error(`Template '${templateId}' not found`);
  }

  private substituteParameters(template: string, params: Record<string, string>): string {
    return template.replace(/\${(\w+)}/g, (_: unknown, key: string) => {
      const val = params[key];
      return typeof val === 'string' ? val : '';
    });
  }
}
