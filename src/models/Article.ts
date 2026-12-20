import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type ArticleStatus = 'draft' | 'published' | 'scheduled';

export interface IGalleryImage {
  url: string;
  alt: string;
  caption: string;
}

export interface IArticleRevision {
  title: string;
  subtitle: string;
  content: string;
  updatedBy: mongoose.Types.ObjectId;
  updatedAt: Date;
  note: string;
}

export interface IArticle extends Document {
  title: string;
  subtitle: string;
  slug: string;
  shortDescription: string;
  content: string;
  featuredImage: string;
  featuredImageAlt: string;
  featuredImageCaption: string;
  featuredImageAttribution: string;
  galleryImages: IGalleryImage[];
  category: mongoose.Types.ObjectId;
  subcategory?: mongoose.Types.ObjectId | null;
  tags: string[];
  keywords: string[];
  author: mongoose.Types.ObjectId;
  status: ArticleStatus;
  publishedAt?: Date;
  scheduledAt?: Date;
  isFeatured: boolean;
  isBreaking: boolean;
  isTrending: boolean;
  isLatest: boolean;
  isDeshVidesh: boolean;
  isEditorsPick: boolean;
  views: number;
  readingTime: number;
  language: 'hi' | 'en';
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  ogImage: string;
  revisions: IArticleRevision[];
  createdAt: Date;
  updatedAt: Date;
}

const ArticleSchema = new Schema<IArticle>(
  {
    title: { type: String, required: true, trim: true, maxlength: 220 },
    subtitle: { type: String, default: '', trim: true, maxlength: 320 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, required: true, trim: true, maxlength: 500 },
    content: { type: String, required: true },
    featuredImage: { type: String, default: '' },
    featuredImageAlt: { type: String, default: '' },
    featuredImageCaption: { type: String, default: '' },
    featuredImageAttribution: { type: String, default: '' },
    galleryImages: [
      {
        url: { type: String, required: true },
        alt: { type: String, default: '' },
        caption: { type: String, default: '' },
      },
    ],
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    subcategory: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    tags: [{ type: String, trim: true, lowercase: true }],
    keywords: [{ type: String, trim: true }],
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: {
      type: String,
      enum: ['draft', 'published', 'scheduled'],
      default: 'draft',
      index: true,
    },
    publishedAt: { type: Date, index: true },
    scheduledAt: { type: Date, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isBreaking: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false, index: true },
    isLatest: { type: Boolean, default: false, index: true },
    isDeshVidesh: { type: Boolean, default: false, index: true },
    isEditorsPick: { type: Boolean, default: false, index: true },
    views: { type: Number, default: 0, index: true },
    readingTime: { type: Number, default: 1 },
    language: { type: String, enum: ['hi', 'en'], default: 'hi', index: true },
    seoTitle: { type: String, default: '', maxlength: 160 },
    seoDescription: { type: String, default: '', maxlength: 320 },
    canonicalUrl: { type: String, default: '' },
    ogImage: { type: String, default: '' },
    revisions: [
      {
        title: String,
        subtitle: String,
        content: String,
        updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        updatedAt: { type: Date, default: Date.now },
        note: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

ArticleSchema.index(
  {
    title: 'text',
    subtitle: 'text',
    shortDescription: 'text',
    tags: 'text',
    keywords: 'text',
  },
  { language_override: 'textLanguage' }
);
ArticleSchema.index({ status: 1, publishedAt: -1 });
ArticleSchema.index({ status: 1, category: 1, publishedAt: -1 });

export const Article: Model<IArticle> =
  mongoose.models.Article || mongoose.model<IArticle>('Article', ArticleSchema);
