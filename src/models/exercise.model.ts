import mongoose, { Schema, model, Document } from 'mongoose';

export interface IExercise extends Document {
  name: string;
  muscleGroup: string;
  equipment: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: 'strength' | 'cardio' | 'core' | 'mobility';
  defaultUnit: 'reps' | 'time';
  isCompound: boolean;
  imagePath?: string;
  isCustom: boolean;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const exerciseSchema = new Schema<IExercise>(
  {
    name: { type: String, required: true, trim: true },
    muscleGroup: { type: String, required: true },
    equipment: { type: [String], default: [] },
    difficulty: {
      type: String,
      required: true,
      enum: ['beginner', 'intermediate', 'advanced']
    },
    category: {
      type: String,
      default: 'strength',
      enum: ['strength', 'cardio', 'core', 'mobility']
    },
    defaultUnit: {
      type: String,
      default: 'reps',
      enum: ['reps', 'time']
    },
    isCompound: { type: Boolean, default: false },
    imagePath: { type: String },
    isCustom: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

exerciseSchema.index({ equipment: 1, muscleGroup: 1, difficulty: 1 });
exerciseSchema.index({ name: 'text' });

export const Exercise = model<IExercise>('Exercise', exerciseSchema);

