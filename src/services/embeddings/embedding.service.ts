import { EmbeddingProvider, getEmbeddingProvider } from '../llm';
import {
  SEARCH_DOCUMENT_PREFIX,
  SEARCH_QUERY_PREFIX,
  WorkoutSourceTextInput,
  buildWorkoutSourceText,
} from './sourceText';

export interface EmbeddingOutput {
  embedding: number[];
  model: string;
}

export interface WorkoutEmbeddingOutput {
  sourceText: string;
  embedding: number[];
  embeddingModel: string;
}

export class EmbeddingService {
  private readonly providerOverride?: EmbeddingProvider;

  constructor(provider?: EmbeddingProvider) {
    this.providerOverride = provider;
  }

  private get provider(): EmbeddingProvider {
    return this.providerOverride ?? getEmbeddingProvider();
  }

  async embedDocument(text: string): Promise<EmbeddingOutput> {
    const prefixed = text.startsWith(SEARCH_DOCUMENT_PREFIX)
      ? text
      : `${SEARCH_DOCUMENT_PREFIX}${text}`;
    const embedding = await this.provider.embed(prefixed);
    return { embedding, model: this.provider.modelName };
  }

  async embedQuery(query: string): Promise<EmbeddingOutput> {
    const prefixed = query.startsWith(SEARCH_QUERY_PREFIX)
      ? query
      : `${SEARCH_QUERY_PREFIX}${query.trim()}`;
    const embedding = await this.provider.embed(prefixed);
    return { embedding, model: this.provider.modelName };
  }

  async generateWorkoutEmbedding(
    input: WorkoutSourceTextInput
  ): Promise<WorkoutEmbeddingOutput> {
    const sourceText = buildWorkoutSourceText(input);
    const { embedding, model } = await this.embedDocument(sourceText);
    return {
      sourceText,
      embedding,
      embeddingModel: model,
    };
  }
}

export const embeddingService = new EmbeddingService();
