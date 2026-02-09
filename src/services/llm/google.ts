import { LLMClient, LLMResponse } from './types';

export class GoogleClient implements LLMClient {
  private apiKey: string;
  private model: string;
  private baseURL = 'https://generativelanguage.googleapis.com/v1beta';

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
  }

  /**
   * List all available models from Google AI API
   */
  async listAvailableModels(): Promise<string[]> {
    console.log('🔍 Attempting to list available models...');

    try {
      const response = await fetch(
        `${this.baseURL}/models?key=${this.apiKey}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('📡 List models response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Failed to list models:', response.status, errorText);
        return [];
      }

      const data = await response.json();
      console.log('📦 Raw API response:', data);

      const models = data.models
        ?.filter((m: any) => m.supportedGenerationMethods?.includes('generateContent'))
        ?.map((m: any) => m.name.replace('models/', '')) || [];

      console.log('✅ Available Gemini models that support generateContent:', models);
      return models;
    } catch (error) {
      console.error('💥 Error listing models:', error);
      return [];
    }
  }

  async generateCompletion(systemPrompt: string, userPrompt: string): Promise<LLMResponse> {
    console.log('=== Google API Request ===');
    console.log('Model:', this.model);
    console.log('System Prompt:', systemPrompt);
    console.log('User Prompt (first 500 chars):', userPrompt.substring(0, 500));

    const response = await fetch(
      `${this.baseURL}/models/${this.model}:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: systemPrompt
            }]
          },
          contents: [{
            parts: [{
              text: userPrompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8192,  // Increased for longer analyses
            topP: 0.95,
            topK: 40
          },
          safetySettings: [
            {
              category: 'HARM_CATEGORY_HARASSMENT',
              threshold: 'BLOCK_NONE'
            },
            {
              category: 'HARM_CATEGORY_HATE_SPEECH',
              threshold: 'BLOCK_NONE'
            },
            {
              category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
              threshold: 'BLOCK_NONE'
            },
            {
              category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
              threshold: 'BLOCK_NONE'
            }
          ]
        })
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Google API request failed');
    }

    const data = await response.json();

    console.log('=== Google API Response ===');
    console.log('Finish Reason:', data.candidates[0]?.finishReason);
    console.log('Safety Ratings:', data.candidates[0]?.safetyRatings);
    console.log('Response length:', data.candidates[0]?.content?.parts[0]?.text?.length || 0);
    console.log('Token usage:', data.usageMetadata);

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
      console.log('🧪 Testing Google API connection...');
      console.log('📝 Using model:', this.model);
      console.log('🔗 Base URL:', this.baseURL);

      // First, list available models
      console.log('⏳ Step 1: Listing available models...');
      const availableModels = await this.listAvailableModels();
      console.log('📋 Found', availableModels.length, 'models');

      // Test with a minimal generation request
      console.log('⏳ Step 2: Testing generateContent with', this.model);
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
        console.error('❌ Google test connection failed:', response.status, errorText);
        console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.error('🎯 YOU TRIED TO USE:', this.model);
        console.error('✅ AVAILABLE MODELS:', availableModels.length > 0 ? availableModels : 'Could not retrieve list');
        console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        return false;
      }

      console.log('✅ Connection successful!');
      return true;
    } catch (error) {
      console.error('💥 Google test connection error:', error);
      return false;
    }
  }
}
