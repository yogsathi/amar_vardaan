import React from 'react';
import { connectDB } from '@/lib/db';
import { Category } from '@/models/Category';
import { Article } from '@/models/Article';
import { getOrCreateSettings } from '@/lib/settings';
import { SiteHeader } from '@/components/public/SiteHeader';
import { BreakingTicker } from '@/components/public/BreakingTicker';
import { SiteFooter } from '@/components/public/SiteFooter';

export const dynamic = 'force-dynamic';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  let categories: { _id: string; name: string; slug: string }[] = [];
  let breakingItems: { _id: string; title: string; slug: string }[] = [];
  let inTheNews: { _id: string; title: string; slug: string }[] = [];
  let settings = null;

  try {
    await connectDB();
    const [cats, breaking, trending, siteSettings] = await Promise.all([
      Category.find({ isActive: true, showInNav: true, parent: null })
        .sort({ order: 1, name: 1 })
        .select('name slug')
        .lean(),
      Article.find({ status: 'published', isBreaking: true })
        .sort({ publishedAt: -1 })
        .limit(6)
        .select('title slug')
        .lean(),
      Article.find({ status: 'published' })
        .sort({ isTrending: -1, publishedAt: -1 })
        .limit(6)
        .select('title slug')
        .lean(),
      getOrCreateSettings(),
    ]);

    categories = cats.map((c) => ({ _id: String(c._id), name: c.name, slug: c.slug }));
    breakingItems = breaking.map((b) => ({ _id: String(b._id), title: b.title, slug: b.slug }));
    inTheNews = trending.map((t) => ({ _id: String(t._id), title: t.title, slug: t.slug }));
    settings = siteSettings;
  } catch (err) {
    console.error('[PublicLayout DB Error]', err);
  }

  const headerProps = {
    siteName: settings?.siteName || 'Amar Vardan Magazine',
    tagline:
      settings?.tagline || 'Independent Journalism, National Perspectives & Editorial Depth',
    logoUrl: settings?.logoUrl || '/images/amar-vardan-logo.jpg',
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
      <main className="flex-1">{children}</main>
      <SiteFooter categories={categories} settings={footerProps} />
    </div>
  );
}
