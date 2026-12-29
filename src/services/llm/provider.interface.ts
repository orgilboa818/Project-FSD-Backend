export interface EmbeddingProvider {
  readonly modelName: string;
  readonly dimensions: number;
  embed(text: string): Promise<number[]>;
  checkHealth(): Promise<boolean>;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
}

export interface LLMProvider {
  readonly modelName: string;
  chat?(messages: ChatMessage[]): Promise<string>;
  checkHealth(): Promise<boolean>;
}
