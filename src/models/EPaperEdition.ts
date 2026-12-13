import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IEPaperEdition extends Document {
  title: string;
  edition: string;
  issueDate: string; // YYYY-MM-DD
  pdfUrl: string;
  publicId: string;
  pageCount: number;
  sizeBytes: number;
  isActive: boolean;
  views: number;
  downloads: number;
  uploadedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const EPaperEditionSchema = new Schema<IEPaperEdition>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    edition: { type: String, default: 'Lucknow Main Edition', trim: true },
    issueDate: { type: String, required: true, index: true },
    pdfUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    pageCount: { type: Number, default: 1 },
    sizeBytes: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    views: { type: Number, default: 0 },
    downloads: { type: Number, default: 0 },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const EPaperEdition: Model<IEPaperEdition> =
  mongoose.models.EPaperEdition ||
  mongoose.model<IEPaperEdition>('EPaperEdition', EPaperEditionSchema);
