import { EmbeddingProvider } from './provider.interface';

export interface OllamaEmbeddingOptions {
  baseUrl: string;
  modelName: string;
  dimensions: number;
  timeoutMs: number;
}

interface OllamaEmbedResponse {
  embeddings?: unknown;
  error?: string;
}

/**
 * Ollama embedding provider using /api/embed (e.g. nomic-embed-text, 768-dim).
 */
export class OllamaEmbeddingProvider implements EmbeddingProvider {
  public readonly modelName: string;
  public readonly dimensions: number;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor(options: OllamaEmbeddingOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.modelName = options.modelName;
    this.dimensions = options.dimensions;
    this.timeoutMs = options.timeoutMs;
  }

  async embed(text: string): Promise<number[]> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(`${this.baseUrl}/api/embed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: this.modelName, input: text }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        throw new Error(
          `Ollama embed failed (${response.status}): ${errorText || response.statusText}`
        );
      }

      const data = (await response.json()) as OllamaEmbedResponse;
      if (data.error) {
        throw new Error(`Ollama embed error: ${data.error}`);
      }

      const vector = Array.isArray(data.embeddings) ? data.embeddings[0] : undefined;
      if (!Array.isArray(vector) || vector.length !== this.dimensions) {
        const actual = Array.isArray(vector) ? vector.length : 'invalid';
        throw new Error(
          `Expected ${this.dimensions}-dimensional embedding from ${this.modelName}, got ${actual}`
        );
      }

      if (!vector.every((n) => typeof n === 'number' && Number.isFinite(n))) {
        throw new Error(`Ollama returned non-finite embedding values for ${this.modelName}`);
      }

      return vector;
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error(`Ollama embed timed out after ${this.timeoutMs}ms`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async checkHealth(): Promise<boolean> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(this.timeoutMs, 5000));

    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        signal: controller.signal,
      });
      return response.ok;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }
}
