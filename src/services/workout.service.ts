import { Types } from 'mongoose';
import { Exercise } from '../models/exercise.model';
import { IWorkout, IWorkoutExercise, Workout } from '../models/workout.model';
import { embeddingService } from './embeddings/embedding.service';
import { WorkoutExerciseSummary } from './embeddings/sourceText';

export interface WorkoutExerciseInput {
  exerciseId: string | Types.ObjectId;
  sets: number;
  reps?: number;
  durationSec?: number;
  restSec?: number;
}

export interface CreateWorkoutInput {
  title: string;
  description?: string;
  equipment?: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  daysPerWeek?: number;
  goal?: 'hypertrophy' | 'strength' | 'fat_loss' | 'endurance';
  targetDurationMin?: number;
  exercises: WorkoutExerciseInput[];
  isPublished?: boolean;
}

export type UpdateWorkoutInput = Partial<CreateWorkoutInput>;

async function resolveExercisesForIndexing(
  exercises: Array<{ exerciseId: string | Types.ObjectId }>
): Promise<WorkoutExerciseSummary[]> {
  if (exercises.length === 0) return [];

  const ids = exercises.map((e) => new Types.ObjectId(e.exerciseId.toString()));
  const docs = await Exercise.find({ _id: { $in: ids } }).select('name muscleGroup');
  const byId = new Map(docs.map((d) => [d._id.toString(), d]));

  return exercises.map((item) => {
    const doc = byId.get(item.exerciseId.toString());
    if (!doc) {
      throw new Error(`Referenced exercise not found: ${item.exerciseId.toString()}`);
    }
    return { name: doc.name, muscleGroup: doc.muscleGroup };
  });
}

function toWorkoutExercises(exercises: WorkoutExerciseInput[]): IWorkoutExercise[] {
  return exercises.map((e) => ({
    exerciseId: new Types.ObjectId(e.exerciseId.toString()),
    sets: e.sets,
    reps: e.reps,
    durationSec: e.durationSec,
    restSec: e.restSec ?? 60,
  }));
}

/**
 * Creates a workout with deterministic sourceText and 768-dim embedding.
 */
export async function createWorkout(
  authorId: string | Types.ObjectId,
  input: CreateWorkoutInput
): Promise<IWorkout> {
  const resolvedExercises = await resolveExercisesForIndexing(input.exercises);
  const { sourceText, embedding, embeddingModel } =
    await embeddingService.generateWorkoutEmbedding({
      title: input.title,
      description: input.description,
      difficulty: input.difficulty,
      goal: input.goal,
      equipment: input.equipment,
      exercises: resolvedExercises,
    });

  const workout = new Workout({
    authorId: new Types.ObjectId(authorId.toString()),
    title: input.title,
    description: input.description ?? '',
    equipment: input.equipment ?? [],
    difficulty: input.difficulty,
    daysPerWeek: input.daysPerWeek,
    goal: input.goal,
    targetDurationMin: input.targetDurationMin,
    exercises: toWorkoutExercises(input.exercises),
    isPublished: input.isPublished ?? true,
    sourceText,
    embedding,
    embeddingModel,
  });

  return workout.save();
}

/**
 * Updates a workout and recomputes sourceText and embedding when indexed fields change.
 */
export async function updateWorkout(
  workoutId: string | Types.ObjectId,
  authorId: string | Types.ObjectId,
  updates: UpdateWorkoutInput
): Promise<IWorkout | null> {
  const workout = await Workout.findOne({
    _id: new Types.ObjectId(workoutId.toString()),
    authorId: new Types.ObjectId(authorId.toString()),
  });

  if (!workout) {
    return null;
  }

  if (updates.title !== undefined) workout.title = updates.title;
  if (updates.description !== undefined) workout.description = updates.description;
  if (updates.equipment !== undefined) workout.equipment = updates.equipment;
  if (updates.difficulty !== undefined) workout.difficulty = updates.difficulty;
  if (updates.daysPerWeek !== undefined) workout.daysPerWeek = updates.daysPerWeek;
  if (updates.goal !== undefined) workout.goal = updates.goal;
  if (updates.targetDurationMin !== undefined) {
    workout.targetDurationMin = updates.targetDurationMin;
  }
  if (updates.isPublished !== undefined) workout.isPublished = updates.isPublished;
  if (updates.exercises !== undefined) {
    workout.exercises = toWorkoutExercises(updates.exercises);
  }

  const shouldReindex =
    updates.title !== undefined ||
    updates.description !== undefined ||
    updates.equipment !== undefined ||
    updates.difficulty !== undefined ||
    updates.goal !== undefined ||
    updates.exercises !== undefined;

  if (shouldReindex) {
    const resolvedExercises = await resolveExercisesForIndexing(workout.exercises);
    const { sourceText, embedding, embeddingModel } =
      await embeddingService.generateWorkoutEmbedding({
        title: workout.title,
        description: workout.description,
        difficulty: workout.difficulty,
        goal: workout.goal,
        equipment: workout.equipment,
        exercises: resolvedExercises,
      });
    workout.sourceText = sourceText;
    workout.embedding = embedding;
    workout.embeddingModel = embeddingModel;
  }

  return workout.save();
}
