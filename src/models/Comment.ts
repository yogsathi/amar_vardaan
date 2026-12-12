import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IComment extends Document {
  article: mongoose.Types.ObjectId;
  authorName: string;
  authorEmail: string;
  content: string;
  status: 'pending' | 'approved' | 'rejected';
  ipAddress: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    article: { type: Schema.Types.ObjectId, ref: 'Article', required: true, index: true },
    authorName: { type: String, required: true, trim: true, maxlength: 100 },
    authorEmail: { type: String, required: true, lowercase: true, trim: true },
    content: { type: String, required: true, trim: true, maxlength: 1500 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    ipAddress: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Comment: Model<IComment> =
  mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema);
