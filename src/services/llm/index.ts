import { config } from '../../config/env';
import { OllamaEmbeddingProvider } from './ollama.provider';
import { EmbeddingProvider } from './provider.interface';

let customEmbeddingProvider: EmbeddingProvider | null = null;

/**
 * Returns the configured EmbeddingProvider based on LLM_PROVIDER in .env.
 */
export function getEmbeddingProvider(): EmbeddingProvider {
  if (customEmbeddingProvider) {
    return customEmbeddingProvider;
  }

  const provider = config.ai.provider.toLowerCase();
  if (provider === 'ollama') {
    return new OllamaEmbeddingProvider({
      baseUrl: config.ai.ollamaBaseUrl,
      modelName: config.ai.embedModel,
      dimensions: config.ai.embeddingDimensions,
      timeoutMs: config.ai.timeoutMs,
    });
  }

  throw new Error(`Unsupported LLM_PROVIDER for embeddings: ${config.ai.provider}`);
}

export function setEmbeddingProviderForTest(provider: EmbeddingProvider | null): void {
  customEmbeddingProvider = provider;
}

export { EmbeddingProvider, LLMProvider, ChatMessage } from './provider.interface';
export { OllamaEmbeddingProvider } from './ollama.provider';
