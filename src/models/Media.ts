import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IMedia extends Document {
  title: string;
  url: string;
  publicId: string;
  resourceType: 'image' | 'video';
  format: string;
  width?: number;
  height?: number;
  sizeBytes: number;
  altText: string;
  caption: string;
  uploadedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    resourceType: { type: String, enum: ['image', 'video'], default: 'image', index: true },
    format: { type: String, default: '' },
    width: { type: Number },
    height: { type: Number },
    sizeBytes: { type: Number, default: 0 },
    altText: { type: String, default: '', maxlength: 250 },
    caption: { type: String, default: '', maxlength: 400 },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const Media: Model<IMedia> =
  mongoose.models.Media || mongoose.model<IMedia>('Media', MediaSchema);
