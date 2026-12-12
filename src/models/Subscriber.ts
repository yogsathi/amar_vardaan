import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ISubscriber extends Document {
  email: string;
  name: string;
  status: 'active' | 'unsubscribed';
  source: string;
  subscribedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriberSchema = new Schema<ISubscriber>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: '', trim: true, maxlength: 100 },
    status: { type: String, enum: ['active', 'unsubscribed'], default: 'active', index: true },
    source: { type: String, default: 'website' },
    subscribedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Subscriber: Model<ISubscriber> =
  mongoose.models.Subscriber || mongoose.model<ISubscriber>('Subscriber', SubscriberSchema);
