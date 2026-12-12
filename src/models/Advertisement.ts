import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type AdPlacement = 'header' | 'sidebar' | 'in_article' | 'homepage_banner';

export interface IAdvertisement extends Document {
  title: string;
  placement: AdPlacement;
  imageUrl: string;
  targetUrl: string;
  altText: string;
  htmlCode: string;
  startDate?: Date;
  endDate?: Date;
  isActive: boolean;
  impressions: number;
  clicks: number;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AdvertisementSchema = new Schema<IAdvertisement>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    placement: {
      type: String,
      enum: ['header', 'sidebar', 'in_article', 'homepage_banner'],
      required: true,
      index: true,
    },
    imageUrl: { type: String, default: '' },
    targetUrl: { type: String, default: '' },
    altText: { type: String, default: '' },
    htmlCode: { type: String, default: '' },
    startDate: { type: Date },
    endDate: { type: Date },
    isActive: { type: Boolean, default: true, index: true },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Advertisement: Model<IAdvertisement> =
  mongoose.models.Advertisement ||
  mongoose.model<IAdvertisement>('Advertisement', AdvertisementSchema);
