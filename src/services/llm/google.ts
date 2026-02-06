import { LLMClient, LLMResponse } from './types';

export class GoogleClient implements LLMClient {
  private apiKey: string;
  private model: string;
  private baseURL = 'https://generativelanguage.googleapis.com/v1beta';

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateCompletion(systemPrompt: string, userPrompt: string): Promise<LLMResponse> {
    const response = await fetch(
      `${this.baseURL}/models/${this.model}:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `${systemPrompt}\n\n${userPrompt}`
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048
          }
        })
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Google API request failed');
    }

    const data = await response.json();

    return {
      content: data.candidates[0].content.parts[0].text,
      model: this.model,
      usage: data.usageMetadata ? {
        promptTokens: data.usageMetadata.promptTokenCount,
        completionTokens: data.usageMetadata.candidatesTokenCount,
        totalTokens: data.usageMetadata.totalTokenCount
      } : undefined
    };
  }

  async testConnection(): Promise<boolean> {
    try {
      // Test with a minimal generation request
      const response = await fetch(
        `${this.baseURL}/models/${this.model}:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: 'test'
              }]
            }],
            generationConfig: {
              maxOutputTokens: 10
            }
          })
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Google test connection failed:', response.status, errorText);
      }

      return response.ok;
    } catch (error) {
      console.error('Google test connection error:', error);
      return false;
    }
  }
}
