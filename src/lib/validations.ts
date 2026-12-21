import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Valid email is required').max(120),
  password: z.string().min(6, 'Password is required').max(128),
  totpCode: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Valid email is required'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Invalid reset token'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
});

export const articleSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(220),
  subtitle: z.string().max(320).optional().default(''),
  slug: z.string().max(240).optional().default(''),
  shortDescription: z.string().min(10, 'Short description is required').max(500),
  content: z.string().min(20, 'Article content is required'),
  featuredImage: z.string().max(500).optional().default(''),
  featuredImageAlt: z.string().max(240).optional().default(''),
  featuredImageCaption: z.string().max(400).optional().default(''),
  featuredImageAttribution: z.string().max(200).optional().default(''),
  galleryImages: z
    .array(
      z.object({
        url: z.string().min(1),
        alt: z.string().optional().default(''),
        caption: z.string().optional().default(''),
      })
    )
    .optional()
    .default([]),
  category: z.string().min(1, 'Category is required'),
  subcategory: z.string().nullable().optional(),
  tags: z.array(z.string()).optional().default([]),
  keywords: z.array(z.string()).optional().default([]),
  author: z.string().optional(),
  status: z.enum(['draft', 'published', 'scheduled']).default('draft'),
  language: z.enum(['hi', 'en']).optional().default('hi'),
  publishedAt: z.string().optional().nullable(),
  scheduledAt: z.string().optional().nullable(),
  isFeatured: z.boolean().optional().default(false),
  isBreaking: z.boolean().optional().default(false),
  isTrending: z.boolean().optional().default(false),
  isLatest: z.boolean().optional().default(false),
  isDeshVidesh: z.boolean().optional().default(false),
  isEditorsPick: z.boolean().optional().default(false),
  seoTitle: z.string().max(160).optional().default(''),
  seoDescription: z.string().max(320).optional().default(''),
  canonicalUrl: z.string().max(500).optional().default(''),
  ogImage: z.string().max(500).optional().default(''),
  revisionNote: z.string().max(240).optional().default(''),
});

export const categorySchema = z.object({
  name: z.string().min(2, 'Name is required').max(80),
  slug: z.string().max(100).optional().default(''),
  description: z.string().max(500).optional().default(''),
  image: z.string().max(500).optional().default(''),
  parent: z.string().nullable().optional(),
  order: z.number().int().min(0).max(9999).optional().default(0),
  isActive: z.boolean().optional().default(true),
  showInNav: z.boolean().optional().default(true),
  seoTitle: z.string().max(160).optional().default(''),
  seoDescription: z.string().max(320).optional().default(''),
  canonicalUrl: z.string().max(500).optional().default(''),
});

export const userCreateSchema = z.object({
  name: z.string().min(2, 'Name is required').max(120),
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(['super_admin', 'admin', 'editor', 'author', 'reporter']),
  bio: z.string().max(1000).optional().default(''),
  avatar: z.string().max(500).optional().default(''),
  isActive: z.boolean().optional().default(true),
  customPermissions: z.array(z.string()).optional().default([]),
});

export const userUpdateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  email: z.string().email().optional(),
  role: z.enum(['super_admin', 'admin', 'editor', 'author', 'reporter']).optional(),
  bio: z.string().max(1000).optional(),
  avatar: z.string().max(500).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8).max(128).optional(),
  customPermissions: z.array(z.string()).optional(),
  socialLinks: z
    .object({
      x: z.string().optional(),
      linkedin: z.string().optional(),
      instagram: z.string().optional(),
    })
    .optional(),
});

const adPlacementEnum = z.enum([
  'header',
  'sidebar',
  'left_sidebar',
  'right_sidebar',
  'left_curtain',
  'right_curtain',
  'center_feed',
  'full_width',
  'in_article',
  'homepage_banner',
  'footer_banner',
  'popup',
]);

export const advertisementSchema = z.object({
  title: z.string().min(2).max(140),
  placement: adPlacementEnum,
  placements: z.array(adPlacementEnum).optional(),
  imageUrl: z.string().max(500).optional().default(''),
  targetUrl: z.string().max(500).optional().default(''),
  altText: z.string().max(200).optional().default(''),
  htmlCode: z.string().max(5000).optional().default(''),
  heightPx: z.number().min(0).max(800).optional().default(0),
  widthPercent: z.number().min(10).max(100).optional().default(100),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export const newsletterSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  name: z.string().max(100).optional().default(''),
  source: z.string().max(50).optional().default('website'),
});

export const contactSchema = z.object({
  name: z.string().min(2, 'Name is required').max(120),
  email: z.string().email('Valid email is required'),
  phone: z.string().max(30).optional().default(''),
  subject: z.string().min(3, 'Subject is required').max(200),
  message: z.string().min(10, 'Message must be at least 10 characters').max(3000),
  website: z.string().max(0, 'Spam detected').optional().default(''), // Honeypot field
});

export const commentSchema = z.object({
  articleId: z.string().min(1),
  authorName: z.string().min(2, 'Name is required').max(100),
  authorEmail: z.string().email('Valid email is required'),
  content: z.string().min(3, 'Comment cannot be empty').max(1500),
});

export const redirectSchema = z.object({
  fromPath: z.string().min(1).startsWith('/', 'Must start with /'),
  toPath: z.string().min(1),
  statusCode: z.union([z.literal(301), z.literal(302)]).default(301),
  isActive: z.boolean().optional().default(true),
});

export const outreachSchema = z.object({
  title: z.string().min(2).max(180),
  type: z.enum(['backlink_outreach', 'guest_post', 'brand_mention', 'digital_pr']),
  partnerName: z.string().min(2).max(120),
  partnerUrl: z.string().max(500).optional().default(''),
  targetArticleUrl: z.string().max(500).optional().default(''),
  status: z.enum(['planned', 'contacted', 'in_progress', 'published', 'declined']).default('planned'),
  contactEmail: z.string().max(120).optional().default(''),
  notes: z.string().max(2000).optional().default(''),
  followUpDate: z.string().optional().nullable(),
});
