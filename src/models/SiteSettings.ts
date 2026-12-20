import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { DEFAULT_CMS_PAGES, type CmsPageEntry } from '@/lib/cmsPages';

export interface IHomepageBlock {
  enabled: boolean;
  title: string;
  source: 'featured' | 'latest' | 'trending' | 'breaking' | 'desh_videsh' | 'category';
  categorySlug: string;
  limit: number;
}

export interface IHomepageBlocksConfig {
  showTopAd: boolean;
  showBigBreaking: boolean;
  bigBreakingHeading: string;
  bigBreakingBadge: string;
  topLeft: IHomepageBlock;
  topRight: IHomepageBlock;
  bottomLeft: IHomepageBlock;
  bottomRight: IHomepageBlock;
}

export interface IHomepageSection {
  id: string;
  title: string;
  type:
    | 'featured_hero'
    | 'breaking_strip'
    | 'category_grid'
    | 'trending_list'
    | 'latest_feed'
    | 'photo_gallery'
    | 'video_gallery'
    | 'editors_picks'
    | 'ad_banner';
  categorySlug: string;
  limit: number;
  enabled: boolean;
  order: number;
}

export interface ISiteSettings extends Document {
  key: string;
  siteName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  contact: {
    email: string;
    phone: string;
    address: string;
    mapEmbedUrl: string;
  };
  socialLinks: {
    facebook: string;
    instagram: string;
    linkedin: string;
    x: string;
    youtube: string;
  };
  headerSettings: {
    showBreakingTicker: boolean;
    showSearch: boolean;
    showNewsletterBtn: boolean;
    customAnnouncement: string;
    liveStreamUrl: string;
    liveStreamTitle: string;
  };
  footerSettings: {
    aboutText: string;
    copyrightText: string;
    showSocialLinks: boolean;
  };
  homepageSections: IHomepageSection[];
  homepageBlocks: IHomepageBlocksConfig;
  cmsPages: CmsPageEntry[];
  newsletterSettings: {
    enabled: boolean;
    heading: string;
    description: string;
  };
  analytics: {
    gaMeasurementId: string;
    gscVerificationCode: string;
  };
  seoDefaults: {
    defaultTitle: string;
    titleTemplate: string;
    defaultDescription: string;
    defaultOgImage: string;
    robotsTxt: string;
    organizationSchemaName: string;
  };
  audioBriefing: {
    enabled: boolean;
    title: string;
    audioUrl: string;
  };
  homepagePoll: {
    enabled: boolean;
    question: string;
    options: { label: string; votes: number }[];
  };
  liveBroadcast: {
    isLive: boolean;
    reporterName: string;
    location: string;
    headline: string;
    tickerText: string;
    viewerCount: number;
    streamUrl: string;
  };
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: 'global', unique: true },
    siteName: { type: String, default: 'Amar Vardan Magazine' },
    tagline: {
      type: String,
      default: 'Independent Journalism, National Perspectives & Editorial Depth',
    },
    logoUrl: { type: String, default: '/images/amar-vardan-logo.png' },
    faviconUrl: { type: String, default: '/favicon.ico' },
    contact: {
      email: { type: String, default: 'amarvardanmagazine@gmail.com' },
      phone: { type: String, default: '0522-3158258' },
      address: {
        type: String,
        default: 'Bahadur House, Gangotri Dham Colony, Neelmatha, Lucknow, Uttar Pradesh, India',
      },
      mapEmbedUrl: {
        type: String,
        default:
          'https://www.google.com/maps?q=Gangotri+Dham+Colony,+Neelmatha,+Lucknow,+Uttar+Pradesh,+India&output=embed',
      },
    },
    socialLinks: {
      facebook: { type: String, default: 'https://www.facebook.com/' },
      instagram: { type: String, default: 'https://www.instagram.com/' },
      linkedin: { type: String, default: 'https://www.linkedin.com/' },
      x: { type: String, default: 'https://x.com/' },
      youtube: { type: String, default: 'https://www.youtube.com/' },
    },
    headerSettings: {
      showBreakingTicker: { type: Boolean, default: true },
      showSearch: { type: Boolean, default: true },
      showNewsletterBtn: { type: Boolean, default: true },
      customAnnouncement: { type: String, default: '' },
      liveStreamUrl: { type: String, default: '' },
      liveStreamTitle: { type: String, default: 'Amar Vardan Live - 24x7 News & Special Reports' },
    },
    footerSettings: {
      aboutText: {
        type: String,
        default:
          'Amar Vardan Magazine delivers verified, timely reporting and in-depth editorial coverage across national affairs, politics, business, technology, culture, and sports from Lucknow, Uttar Pradesh.',
      },
      copyrightText: {
        type: String,
        default: '© 2026 Amar Vardan Magazine. All rights reserved.',
      },
      showSocialLinks: { type: Boolean, default: true },
    },
    homepageSections: [
      {
        id: { type: String, required: true },
        title: { type: String, required: true },
        type: {
          type: String,
          enum: [
            'featured_hero',
            'breaking_strip',
            'category_grid',
            'trending_list',
            'latest_feed',
            'photo_gallery',
            'video_gallery',
            'editors_picks',
            'ad_banner',
          ],
          required: true,
        },
        categorySlug: { type: String, default: '' },
        limit: { type: Number, default: 6 },
        enabled: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
      },
    ],
    newsletterSettings: {
      enabled: { type: Boolean, default: true },
      heading: { type: String, default: 'Subscribe to Amar Vardan Daily Briefing' },
      description: {
        type: String,
        default: 'Get curated top headlines, investigative reports, and weekend magazine reads.',
      },
    },
    analytics: {
      gaMeasurementId: { type: String, default: '' },
      gscVerificationCode: { type: String, default: '' },
    },
    seoDefaults: {
      defaultTitle: {
        type: String,
        default: 'Amar Vardan Magazine | Latest News, National Affairs & Editorial',
      },
      titleTemplate: { type: String, default: '%s | Amar Vardan Magazine' },
      defaultDescription: {
        type: String,
        default:
          'Read breaking news, national and international headlines, politics, business, technology, sports, and in-depth editorial stories on Amar Vardan Magazine.',
      },
      defaultOgImage: { type: String, default: '' },
      robotsTxt: {
        type: String,
        default: `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: /sitemap.xml\nSitemap: /news-sitemap.xml`,
      },
      organizationSchemaName: { type: String, default: 'Amar Vardan Magazine' },
    },
    audioBriefing: {
      enabled: { type: Boolean, default: true },
      title: { type: String, default: 'Top News Audio Briefing - Daily Edition' },
      audioUrl: { type: String, default: '' },
    },
    homepagePoll: {
      enabled: { type: Boolean, default: true },
      question: {
        type: String,
        default: 'Should tier-2 cities prioritize electric public transit over new highway flyovers?',
      },
      options: {
        type: [{ label: String, votes: { type: Number, default: 0 } }],
        default: [
          { label: 'Yes', votes: 68 },
          { label: 'No', votes: 32 },
        ],
      },
    },
    liveBroadcast: {
      isLive: { type: Boolean, default: true },
      reporterName: { type: String, default: 'Amar Vardan Bureau' },
      location: { type: String, default: 'Lucknow, Uttar Pradesh' },
      headline: { type: String, default: 'Amar Vardan Live - 24x7 News & Ground Reports' },
      tickerText: { type: String, default: 'Live updates from Amar Vardan Magazine Newsroom' },
      viewerCount: { type: Number, default: 1200 },
      streamUrl: { type: String, default: '' },
    },
    homepageBlocks: {
      showTopAd: { type: Boolean, default: true },
      showBigBreaking: { type: Boolean, default: true },
      bigBreakingHeading: { type: String, default: 'अहम खबरें' },
      bigBreakingBadge: { type: String, default: 'BIG BREAKING' },
      topLeft: {
        enabled: { type: Boolean, default: true },
        title: { type: String, default: 'बड़ी खबरें' },
        source: { type: String, default: 'featured' },
        categorySlug: { type: String, default: '' },
        limit: { type: Number, default: 5 },
      },
      topRight: {
        enabled: { type: Boolean, default: true },
        title: { type: String, default: 'ताज़ा खबरें' },
        source: { type: String, default: 'latest' },
        categorySlug: { type: String, default: '' },
        limit: { type: Number, default: 5 },
      },
      bottomLeft: {
        enabled: { type: Boolean, default: true },
        title: { type: String, default: 'देश-विदेश' },
        source: { type: String, default: 'desh_videsh' },
        categorySlug: { type: String, default: 'national' },
        limit: { type: Number, default: 5 },
      },
      bottomRight: {
        enabled: { type: Boolean, default: true },
        title: { type: String, default: 'ट्रेंडिंग / ब्रेकिंग' },
        source: { type: String, default: 'trending' },
        categorySlug: { type: String, default: '' },
        limit: { type: Number, default: 5 },
      },
    },
    cmsPages: {
      type: [
        {
          key: { type: String, required: true },
          enabled: { type: Boolean, default: true },
          hi: {
            title: { type: String, default: '' },
            subtitle: { type: String, default: '' },
            content: { type: String, default: '' },
          },
          en: {
            title: { type: String, default: '' },
            subtitle: { type: String, default: '' },
            content: { type: String, default: '' },
          },
        },
      ],
      default: DEFAULT_CMS_PAGES,
    },
  },
  { timestamps: true }
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings || mongoose.model<ISiteSettings>('SiteSettings', SiteSettingsSchema);
