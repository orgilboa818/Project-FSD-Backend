import mongoose, { Schema, model } from 'mongoose';

export interface IPostEmbedding {
  postId: mongoose.Types.ObjectId;
  embedding: number[];
  model: string;
  dim: number;
  sourceText?: string;
  createdAt: Date;
  updatedAt: Date;
}

const postEmbeddingSchema = new Schema<IPostEmbedding>(
  {
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true, unique: true },
    embedding: { type: [Number], required: true },
    model: { type: String, required: true },
    dim: { type: Number, required: true },
    sourceText: { type: String }
  },
  { timestamps: true }
);

postEmbeddingSchema.index({ postId: 1 }, { unique: true });
postEmbeddingSchema.index({ model: 1, dim: 1 });

export const PostEmbedding = model<IPostEmbedding>('PostEmbedding', postEmbeddingSchema);

