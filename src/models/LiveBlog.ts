import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ILiveBlogUpdate {
  _id?: mongoose.Types.ObjectId;
  title: string;
  content: string;
  imageUrl?: string;
  isKeyEvent: boolean;
  postedBy: mongoose.Types.ObjectId;
  postedAt: Date;
}

export interface ILiveBlog extends Document {
  title: string;
  slug: string;
  summary: string;
  coverImage: string;
  category?: mongoose.Types.ObjectId | null;
  status: 'live' | 'concluded';
  updates: ILiveBlogUpdate[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const LiveBlogSchema = new Schema<ILiveBlog>(
  {
    title: { type: String, required: true, trim: true, maxlength: 220 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    summary: { type: String, default: '', maxlength: 500 },
    coverImage: { type: String, default: '' },
    category: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    status: { type: String, enum: ['live', 'concluded'], default: 'live', index: true },
    updates: [
      {
        title: { type: String, default: '' },
        content: { type: String, required: true },
        imageUrl: { type: String, default: '' },
        isKeyEvent: { type: Boolean, default: false },
        postedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        postedAt: { type: Date, default: Date.now },
      },
    ],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const LiveBlog: Model<ILiveBlog> =
  mongoose.models.LiveBlog || mongoose.model<ILiveBlog>('LiveBlog', LiveBlogSchema);
