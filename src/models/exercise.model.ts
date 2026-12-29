import { Document, Schema, model } from 'mongoose';

export interface IExercise extends Document {
  name: string;
  muscleGroup: string;
  equipment: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: 'strength' | 'cardio' | 'core' | 'mobility';
  defaultUnit: 'reps' | 'time';
  isCompound: boolean;
  isCustom: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const exerciseSchema = new Schema<IExercise>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    muscleGroup: {
      type: String,
      required: true,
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
    category: {
      type: String,
      enum: ['strength', 'cardio', 'core', 'mobility'],
      default: 'strength',
    },
    defaultUnit: {
      type: String,
      enum: ['reps', 'time'],
      default: 'reps',
    },
    isCompound: {
      type: Boolean,
      default: false,
    },
    isCustom: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

exerciseSchema.index({ equipment: 1, muscleGroup: 1, difficulty: 1 });
exerciseSchema.index({ name: 'text' });

export const Exercise = model<IExercise>('Exercise', exerciseSchema);
