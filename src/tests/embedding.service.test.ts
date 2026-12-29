import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { getBodyRegionsForMuscles } from '../services/embeddings/taxonomy';
import {
  SEARCH_DOCUMENT_PREFIX,
  buildWorkoutSourceText,
} from '../services/embeddings/sourceText';
import { OllamaEmbeddingProvider } from '../services/llm/ollama.provider';
import { EmbeddingService } from '../services/embeddings/embedding.service';

describe('Body-region taxonomy & deterministic sourceText', () => {
  it('maps quadriceps to legs and lower body, deduplicating and sorting', () => {
    const regions = getBodyRegionsForMuscles(['quadriceps', 'hamstrings', 'chest']);
    expect(regions).toEqual(['chest', 'legs', 'lower body', 'push', 'upper body']);
  });

  it('produces identical search_document: sourceText for identical inputs', () => {
    const input = {
      title: 'Leg Day Power',
      description: 'Compound lower body strength',
      difficulty: 'intermediate',
      goal: 'strength',
      equipment: ['barbell', 'dumbbells'],
      exercises: [
        { name: 'Barbell Squat', muscleGroup: 'quadriceps' },
        { name: 'Romanian Deadlift', muscleGroup: 'hamstrings' },
      ],
    };

    const first = buildWorkoutSourceText(input);
    const second = buildWorkoutSourceText(input);

    expect(first).toBe(second);
    expect(first.startsWith(SEARCH_DOCUMENT_PREFIX)).toBe(true);
    expect(first).toContain('Title: Leg Day Power');
    expect(first).toContain('Exercises: Barbell Squat, Romanian Deadlift');
    expect(first).toContain('Muscle Groups: hamstrings, quadriceps');
    expect(first).toContain('Body Regions: legs, lower body');
  });
});

describe('OllamaEmbeddingProvider', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('calls /api/embed and returns a 768-dimensional vector', async () => {
    const mockVector = Array.from({ length: 768 }, (_, i) => i * 0.001);
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ({ embeddings: [mockVector] }),
    })) as unknown as typeof fetch;

    const provider = new OllamaEmbeddingProvider({
      baseUrl: 'http://localhost:11434',
      modelName: 'nomic-embed-text',
      dimensions: 768,
      timeoutMs: 5000,
    });

    const result = await provider.embed('search_document: Title: Test');
    expect(result).toHaveLength(768);
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:11434/api/embed',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('throws when Ollama returns wrong vector dimensions', async () => {
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ({ embeddings: [[0.1, 0.2, 0.3]] }),
    })) as unknown as typeof fetch;

    const provider = new OllamaEmbeddingProvider({
      baseUrl: 'http://localhost:11434',
      modelName: 'nomic-embed-text',
      dimensions: 768,
      timeoutMs: 5000,
    });

    await expect(provider.embed('search_document: test')).rejects.toThrow(
      'Expected 768-dimensional embedding'
    );
  });

  it('EmbeddingService prefixes search_query: for embedQuery', async () => {
    const mockEmbed = jest.fn(async () => Array(768).fill(0.5));
    const service = new EmbeddingService({
      modelName: 'nomic-embed-text',
      dimensions: 768,
      embed: mockEmbed,
      checkHealth: async () => true,
    });

    const res = await service.embedQuery('upper body dumbbells');
    expect(mockEmbed).toHaveBeenCalledWith('search_query: upper body dumbbells');
    expect(res.embedding).toHaveLength(768);
    expect(res.model).toBe('nomic-embed-text');
  });
});
