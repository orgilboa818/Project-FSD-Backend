import mongoose, { Schema, model } from 'mongoose';

const userSchema = new Schema(
  {
    username: { type: String, required: true, trim: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String },
    googleId: { type: String },
    avatarUrl: { type: String }
  },
  { timestamps: true }
);

export const User = model('User', userSchema);
