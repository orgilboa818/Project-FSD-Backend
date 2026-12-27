import mongoose, { Schema, model, Document } from 'mongoose';

export interface IPostExercise {
  exerciseId: mongoose.Types.ObjectId;
  sets: number;
  reps?: number;
  durationSec?: number;
  restSec: number;
}

export interface IPost extends Document {
  authorId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  imagePath?: string;
  type: 'workout' | 'text' | 'image';
  equipment: string[];
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  daysPerWeek?: number;
  goal?: 'hypertrophy' | 'strength' | 'fat_loss' | 'endurance';
  targetDurationMin?: number;
  exercises: IPostExercise[];
  isPublished: boolean;
  likesCount: number;
  commentsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const postExerciseSchema = new Schema<IPostExercise>({
  exerciseId: { type: Schema.Types.ObjectId, ref: 'Exercise', required: true },
  sets: { type: Number, required: true },
  reps: { type: Number },
  durationSec: { type: Number },
  restSec: { type: Number, default: 60 }
}, { _id: false });

const postSchema = new Schema<IPost>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    imagePath: { type: String },
    type: {
      type: String,
      default: 'workout',
      enum: ['workout', 'text', 'image']
    },
    equipment: { type: [String], default: [] },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced']
    },
    daysPerWeek: { type: Number },
    goal: {
      type: String,
      enum: ['hypertrophy', 'strength', 'fat_loss', 'endurance']
    },
    targetDurationMin: { type: Number },
    exercises: [postExerciseSchema],
    isPublished: { type: Boolean, default: true },
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });
postSchema.index({ authorId: 1, createdAt: -1 });
postSchema.index({ type: 1, difficulty: 1, equipment: 1 });

export const Post = model<IPost>('Post', postSchema);

