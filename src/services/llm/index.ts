import { LLMProvider } from '../../types';
import { LLMClient } from './types';
import { OpenAIClient } from './openai';
import { AnthropicClient } from './anthropic';
import { GoogleClient } from './google';
import { OpenRouterClient } from './openrouter';

export function createLLMClient(provider: LLMProvider, apiKey: string, model: string): LLMClient {
  switch (provider) {
    case 'openai':
      return new OpenAIClient(apiKey, model);
    case 'anthropic':
      return new AnthropicClient(apiKey, model);
    case 'google':
      return new GoogleClient(apiKey, model);
    case 'openrouter':
      return new OpenRouterClient(apiKey, model);
    default:
      throw new Error(`Unsupported LLM provider: ${provider}`);
  }
}

export * from './types';
