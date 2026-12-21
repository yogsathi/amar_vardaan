import React from 'react';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/db';
import { Category } from '@/models/Category';
import { Article } from '@/models/Article';
import { GalleryItem } from '@/models/GalleryItem';
import { getOrCreateSettings } from '@/lib/settings';
import { SiteHeader } from '@/components/public/SiteHeader';
import { BreakingTicker } from '@/components/public/BreakingTicker';
import { SiteFooter } from '@/components/public/SiteFooter';
import { PopupAdModal } from '@/components/public/PopupAdModal';
import { CurtainAds } from '@/components/public/CurtainAds';
import {
  FloatingVideoSuggestion,
  type FloatingVideoProp,
} from '@/components/public/FloatingVideoSuggestion';

export const dynamic = 'force-dynamic';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  let categories: { _id: string; name: string; slug: string }[] = [];
  let breakingItems: { _id: string; title: string; slug: string }[] = [];
  let inTheNews: { _id: string; title: string; slug: string }[] = [];
  let floatingVideo: FloatingVideoProp | null = null;
  let settings = null;

  try {
    await connectDB();
    const cookieStore = await cookies();
    const lang = cookieStore.get('av_lang')?.value === 'en' ? 'en' : 'hi';
    const [cats, breaking, trending, latestVideo, siteSettings] = await Promise.all([
      Category.find({ isActive: true, showInNav: true, parent: null })
        .sort({ order: 1, name: 1 })
        .select('name slug')
        .lean(),
      Article.find({ status: 'published', isBreaking: true, language: lang })
        .sort({ publishedAt: -1 })
        .limit(6)
        .select('title slug')
        .lean(),
      Article.find({ status: 'published', language: lang })
        .sort({ isTrending: -1, publishedAt: -1 })
        .limit(6)
        .select('title slug')
        .lean(),
      GalleryItem.findOne({ type: 'video', isPublished: true })
        .sort({ publishedAt: -1 })
        .lean(),
      getOrCreateSettings(),
    ]);

    categories = cats.map((c) => ({ _id: String(c._id), name: c.name, slug: c.slug }));
    breakingItems = breaking.map((b) => ({ _id: String(b._id), title: b.title, slug: b.slug }));
    inTheNews = trending.map((t) => ({ _id: String(t._id), title: t.title, slug: t.slug }));
    settings = siteSettings;

    if (siteSettings?.liveBroadcast?.isLive && siteSettings?.liveBroadcast?.streamUrl) {
      floatingVideo = {
        title: siteSettings.liveBroadcast.headline || 'Amar Vardan Live',
        mediaUrl: siteSettings.liveBroadcast.streamUrl,
        thumbnailUrl: latestVideo?.thumbnailUrl,
        href: '/breaking',
        isLive: true,
      };
    } else if (latestVideo) {
      floatingVideo = {
        title: latestVideo.title,
        mediaUrl: latestVideo.mediaUrl,
        thumbnailUrl: latestVideo.thumbnailUrl,
        href: '/video-gallery',
        isLive: false,
      };
    }
  } catch (err) {
    console.warn('[PublicLayout DB Warning]', err instanceof Error ? err.message : err);
  }

  const headerProps = {
    siteName: settings?.siteName || 'Amar Vardan Magazine',
    tagline:
      settings?.tagline || 'Independent Journalism, National Perspectives & Editorial Depth',
    logoUrl:
      !settings?.logoUrl || settings.logoUrl.includes('amar-vardan-logo')
        ? '/images/amar-vardan-logo.png'
        : settings.logoUrl,
    contactEmail: settings?.contact?.email || 'amarvardanmagazine@gmail.com',
    contactPhone: settings?.contact?.phone || '0522-3158258',
    showSearch: settings?.headerSettings?.showSearch ?? true,
    showNewsletterBtn: settings?.headerSettings?.showNewsletterBtn ?? true,
    customAnnouncement: settings?.headerSettings?.customAnnouncement || '',
    socialLinks: settings?.socialLinks || {},
  };

  const footerProps = {
    siteName: settings?.siteName || 'Amar Vardan Magazine',
    aboutText:
      settings?.footerSettings?.aboutText ||
      'Amar Vardan Magazine delivers verified, timely reporting and in-depth editorial coverage from Lucknow, Uttar Pradesh.',
    copyrightText:
      settings?.footerSettings?.copyrightText ||
      '© 2026 Amar Vardan Magazine. All rights reserved.',
    contactEmail: settings?.contact?.email || 'amarvardanmagazine@gmail.com',
    contactPhone: settings?.contact?.phone || '0522-3158258',
    contactAddress:
      settings?.contact?.address ||
      'Bahadur House, Gangotri Dham Colony, Neelmatha, Lucknow, Uttar Pradesh, India',
    socialLinks: settings?.socialLinks || {},
    newsletterHeading:
      settings?.newsletterSettings?.heading || 'Subscribe to Amar Vardan Daily Briefing',
    newsletterDescription:
      settings?.newsletterSettings?.description ||
      'Get curated top headlines, investigative reports, and weekend magazine reads.',
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader categories={categories} settings={headerProps} inTheNews={inTheNews} />
      {(settings?.headerSettings?.showBreakingTicker ?? true) && (
        <BreakingTicker items={breakingItems} />
      )}
      <main className="relative flex-1">
        <CurtainAds />
        {children}
      </main>
      <FloatingVideoSuggestion video={floatingVideo} />
      <PopupAdModal />
      <SiteFooter categories={categories} settings={footerProps} />
    </div>
  );
}
