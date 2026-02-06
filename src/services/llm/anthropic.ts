import { LLMClient, LLMResponse } from './types';

export class AnthropicClient implements LLMClient {
  private apiKey: string;
  private model: string;
  private baseURL = 'https://api.anthropic.com/v1';

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateCompletion(systemPrompt: string, userPrompt: string): Promise<LLMResponse> {
    const response = await fetch(`${this.baseURL}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 4096,
        system: systemPrompt,
        messages: [
          { role: 'user', content: userPrompt }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = 'Anthropic API request failed';
      try {
        const error = JSON.parse(errorText);
        errorMessage = error.error?.message || error.message || errorText;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();

    // Validate response structure
    if (!data.content || !Array.isArray(data.content) || data.content.length === 0) {
      console.error('Invalid Anthropic response structure:', data);
      throw new Error('Invalid response from Anthropic API');
    }

    if (!data.content[0].text) {
      console.error('No text content in Anthropic response:', data);
      throw new Error('No text content received from Anthropic API');
    }

    return {
      content: data.content[0].text,
      model: data.model,
      usage: {
        promptTokens: data.usage?.input_tokens || 0,
        completionTokens: data.usage?.output_tokens || 0,
        totalTokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0)
      }
    };
  }

  async testConnection(): Promise<boolean> {
    try {
      // Anthropic doesn't have a models endpoint, so we'll make a minimal request
      const response = await fetch(`${this.baseURL}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: 10,
          messages: [
            { role: 'user', content: 'test' }
          ]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Anthropic test connection failed:', response.status, errorText);
      }

      return response.ok;
    } catch (error) {
      console.error('Anthropic test connection error:', error);
      return false;
    }
  }
}
