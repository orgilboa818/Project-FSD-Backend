import { Document, Schema, Types, model } from 'mongoose';

export interface IWorkoutExercise {
  exerciseId: Types.ObjectId;
  sets: number;
  reps?: number;
  durationSec?: number;
  restSec: number;
}

export interface IWorkout extends Document {
  authorId: Types.ObjectId;
  title: string;
  description: string;
  equipment: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  daysPerWeek?: number;
  goal?: 'hypertrophy' | 'strength' | 'fat_loss' | 'endurance';
  targetDurationMin?: number;
  exercises: IWorkoutExercise[];
  isPublished: boolean;
  sourceText: string;
  embedding: number[];
  embeddingModel?: string;
  createdAt: Date;
  updatedAt: Date;
}

const workoutExerciseSchema = new Schema<IWorkoutExercise>({
  exerciseId: {
    type: Schema.Types.ObjectId,
    ref: 'Exercise',
    required: true,
  },
  sets: {
    type: Number,
    required: true,
  },
  reps: {
    type: Number,
  },
  durationSec: {
    type: Number,
  },
  restSec: {
    type: Number,
    default: 60,
  },
});

const workoutSchema = new Schema<IWorkout>(
  {
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    equipment: {
      type: [String],
      default: [],
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      required: true,
    },
    daysPerWeek: {
      type: Number,
    },
    goal: {
      type: String,
      enum: ['hypertrophy', 'strength', 'fat_loss', 'endurance'],
    },
    targetDurationMin: {
      type: Number,
    },
    exercises: {
      type: [workoutExerciseSchema],
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    sourceText: {
      type: String,
      default: '',
    },
    embedding: {
      type: [Number],
      default: [],
      select: false,
    },
    embeddingModel: {
      type: String,
    },
  },
  { timestamps: true }
);

workoutSchema.index({ authorId: 1, createdAt: -1 });
workoutSchema.index({ difficulty: 1, equipment: 1 });

export const Workout = model<IWorkout>('Workout', workoutSchema);
