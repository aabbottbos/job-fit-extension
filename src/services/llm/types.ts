export interface LLMResponse {
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface LLMClient {
  generateCompletion(systemPrompt: string, userPrompt: string): Promise<LLMResponse>;
  testConnection(): Promise<boolean>;
}
