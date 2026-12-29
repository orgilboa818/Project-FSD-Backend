import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Types } from 'mongoose';
import { setEmbeddingProviderForTest } from '../services/llm';
import { createWorkout, updateWorkout } from '../services/workout.service';

const mockExercises = [
  { _id: new Types.ObjectId(), name: 'Barbell Squat', muscleGroup: 'quadriceps' },
  { _id: new Types.ObjectId(), name: 'Pushups', muscleGroup: 'chest' },
];

let savedWorkouts: any[] = [];

jest.mock('../models/exercise.model', () => ({
  Exercise: {
    find: jest.fn(() => ({
      select: jest.fn(async () => mockExercises),
    })),
  },
}));

jest.mock('../models/workout.model', () => {
  class MockWorkout {
    _id: Types.ObjectId;
    authorId: Types.ObjectId;
    title: string;
    description: string;
    equipment: string[];
    difficulty: string;
    goal?: string;
    exercises: any[];
    sourceText: string;
    embedding: number[];
    embeddingModel?: string;

    constructor(data: any) {
      this._id = data._id || new Types.ObjectId();
      this.authorId = data.authorId;
      this.title = data.title;
      this.description = data.description;
      this.equipment = data.equipment;
      this.difficulty = data.difficulty;
      this.goal = data.goal;
      this.exercises = data.exercises;
      this.sourceText = data.sourceText;
      this.embedding = data.embedding;
      this.embeddingModel = data.embeddingModel;
    }

    async save() {
      const idx = savedWorkouts.findIndex((w) => w._id.equals(this._id));
      if (idx >= 0) savedWorkouts[idx] = this;
      else savedWorkouts.push(this);
      return this;
    }

    static async findOne(query: any) {
      return (
        savedWorkouts.find(
          (w) => w._id.equals(query._id) && w.authorId.equals(query.authorId)
        ) || null
      );
    }
  }
  return { Workout: MockWorkout };
});

describe('Workout embedding integration', () => {
  const authorId = new Types.ObjectId();

  beforeEach(() => {
    savedWorkouts = [];
    setEmbeddingProviderForTest({
      modelName: 'nomic-embed-text',
      dimensions: 768,
      embed: jest.fn(async () => Array(768).fill(0.25)),
      checkHealth: async () => true,
    });
  });

  afterEach(() => {
    setEmbeddingProviderForTest(null);
  });

  it('populates sourceText, 768-dim embedding, and embeddingModel on createWorkout', async () => {
    const workout = await createWorkout(authorId, {
      title: 'Quad Focus',
      description: 'Lower body strength',
      difficulty: 'intermediate',
      equipment: ['barbell'],
      exercises: [{ exerciseId: mockExercises[0]._id, sets: 4, reps: 8 }],
    });

    expect(workout.sourceText).toContain('search_document:');
    expect(workout.sourceText).toContain('Body Regions: legs, lower body');
    expect(workout.embedding).toHaveLength(768);
    expect(workout.embeddingModel).toBe('nomic-embed-text');
  });

  it('recomputes sourceText and embedding on updateWorkout', async () => {
    const created = await createWorkout(authorId, {
      title: 'Initial Workout',
      difficulty: 'beginner',
      exercises: [{ exerciseId: mockExercises[0]._id, sets: 3, reps: 10 }],
    });

    const updated = await updateWorkout(created._id, authorId, {
      title: 'Updated Chest & Legs',
      exercises: [
        { exerciseId: mockExercises[0]._id, sets: 3, reps: 10 },
        { exerciseId: mockExercises[1]._id, sets: 3, reps: 12 },
      ],
    });

    expect(updated).not.toBeNull();
    expect(updated!.sourceText).toContain('Title: Updated Chest & Legs');
    expect(updated!.sourceText).toContain('Exercises: Barbell Squat, Pushups');
    expect(updated!.embedding).toHaveLength(768);
  });
});
