import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IGalleryItem extends Document {
  title: string;
  slug: string;
  type: 'photo' | 'video';
  description: string;
  thumbnailUrl: string;
  mediaUrl: string;
  photos: { url: string; caption: string; alt: string }[];
  category?: mongoose.Types.ObjectId | null;
  isPublished: boolean;
  publishedAt: Date;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const GalleryItemSchema = new Schema<IGalleryItem>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    type: { type: String, enum: ['photo', 'video'], required: true, index: true },
    description: { type: String, default: '', maxlength: 600 },
    thumbnailUrl: { type: String, required: true },
    mediaUrl: { type: String, default: '' },
    photos: [
      {
        url: { type: String, required: true },
        caption: { type: String, default: '' },
        alt: { type: String, default: '' },
      },
    ],
    category: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    isPublished: { type: Boolean, default: true, index: true },
    publishedAt: { type: Date, default: Date.now, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const GalleryItem: Model<IGalleryItem> =
  mongoose.models.GalleryItem || mongoose.model<IGalleryItem>('GalleryItem', GalleryItemSchema);
