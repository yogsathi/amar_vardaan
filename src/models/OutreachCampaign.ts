import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IOutreachCampaign extends Document {
  title: string;
  type: 'backlink_outreach' | 'guest_post' | 'brand_mention' | 'digital_pr';
  partnerName: string;
  partnerUrl: string;
  targetArticleUrl: string;
  status: 'planned' | 'contacted' | 'in_progress' | 'published' | 'declined';
  contactEmail: string;
  notes: string;
  followUpDate?: Date;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const OutreachCampaignSchema = new Schema<IOutreachCampaign>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    type: {
      type: String,
      enum: ['backlink_outreach', 'guest_post', 'brand_mention', 'digital_pr'],
      required: true,
      index: true,
    },
    partnerName: { type: String, required: true, trim: true },
    partnerUrl: { type: String, default: '' },
    targetArticleUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['planned', 'contacted', 'in_progress', 'published', 'declined'],
      default: 'planned',
      index: true,
    },
    contactEmail: { type: String, default: '' },
    notes: { type: String, default: '', maxlength: 2000 },
    followUpDate: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const OutreachCampaign: Model<IOutreachCampaign> =
  mongoose.models.OutreachCampaign ||
  mongoose.model<IOutreachCampaign>('OutreachCampaign', OutreachCampaignSchema);
