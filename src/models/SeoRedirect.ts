import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ISeoRedirect extends Document {
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  isActive: boolean;
  hits: number;
  createdAt: Date;
  updatedAt: Date;
}

const SeoRedirectSchema = new Schema<ISeoRedirect>(
  {
    fromPath: { type: String, required: true, unique: true, trim: true },
    toPath: { type: String, required: true, trim: true },
    statusCode: { type: Number, enum: [301, 302], default: 301 },
    isActive: { type: Boolean, default: true, index: true },
    hits: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const SeoRedirect: Model<ISeoRedirect> =
  mongoose.models.SeoRedirect || mongoose.model<ISeoRedirect>('SeoRedirect', SeoRedirectSchema);
