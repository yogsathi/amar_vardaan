import { connectDB } from '@/lib/db';
import { SiteSettings, type ISiteSettings } from '@/models/SiteSettings';

export async function getOrCreateSettings(): Promise<ISiteSettings> {
  await connectDB();
  let settings = await SiteSettings.findOne({ key: 'global' }).lean<ISiteSettings>();
  if (!settings) {
    await SiteSettings.create({
      key: 'global',
      homepageSections: [
        { id: 'hero', title: 'Top Headlines', type: 'featured_hero', categorySlug: '', limit: 5, enabled: true, order: 1 },
        { id: 'breaking', title: 'Breaking News', type: 'breaking_strip', categorySlug: '', limit: 6, enabled: true, order: 2 },
        { id: 'trending', title: 'Trending & Most Read', type: 'trending_list', categorySlug: '', limit: 6, enabled: true, order: 3 },
        { id: 'national', title: 'National Affairs', type: 'category_grid', categorySlug: 'national', limit: 6, enabled: true, order: 4 },
        { id: 'ad1', title: 'Homepage Banner Ad', type: 'ad_banner', categorySlug: '', limit: 1, enabled: true, order: 5 },
        { id: 'politics', title: 'Politics & Governance', type: 'category_grid', categorySlug: 'politics', limit: 4, enabled: true, order: 6 },
        { id: 'business', title: 'Business & Economy', type: 'category_grid', categorySlug: 'business', limit: 4, enabled: true, order: 7 },
        { id: 'technology', title: 'Technology & Innovation', type: 'category_grid', categorySlug: 'technology', limit: 4, enabled: true, order: 8 },
        { id: 'editors', title: "Editor's Picks", type: 'editors_picks', categorySlug: '', limit: 4, enabled: true, order: 9 },
        { id: 'photos', title: 'Photo Gallery', type: 'photo_gallery', categorySlug: '', limit: 4, enabled: true, order: 10 },
        { id: 'videos', title: 'Video News', type: 'video_gallery', categorySlug: '', limit: 4, enabled: true, order: 11 },
        { id: 'latest', title: 'Latest News Feed', type: 'latest_feed', categorySlug: '', limit: 8, enabled: true, order: 12 },
      ],
    });
    settings = (await SiteSettings.findOne({ key: 'global' }).lean<ISiteSettings>())!;
  }
  return settings;
}
