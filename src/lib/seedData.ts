import type mongoose from 'mongoose';
import { hashPassword } from './password';
import { User } from '@/models/User';
import { Category } from '@/models/Category';
import { Article } from '@/models/Article';
import { GalleryItem } from '@/models/GalleryItem';
import { SiteSettings } from '@/models/SiteSettings';

const DEFAULT_CATEGORIES = [
  { name: 'National', slug: 'national', order: 1, description: 'National news, public policy, and developments across India.' },
  { name: 'International', slug: 'international', order: 2, description: 'Global diplomacy, world affairs, and international coverage.' },
  { name: 'Politics', slug: 'politics', order: 3, description: 'Parliamentary affairs, elections, and state governance.' },
  { name: 'Business', slug: 'business', order: 4, description: 'Markets, startups, banking, and Indian economic policy.' },
  { name: 'Technology', slug: 'technology', order: 5, description: 'AI, digital infrastructure, consumer tech, and cybersecurity.' },
  { name: 'Education', slug: 'education', order: 6, description: 'Universities, competitive exams, skilling, and education policy.' },
  { name: 'Entertainment', slug: 'entertainment', order: 7, description: 'Cinema, streaming, arts, and cultural commentary.' },
  { name: 'Sports', slug: 'sports', order: 8, description: 'Cricket, athletics, football, and domestic tournaments.' },
  { name: 'Lifestyle', slug: 'lifestyle', order: 9, description: 'Travel, food, heritage, and modern living.' },
  { name: 'Health', slug: 'health', order: 10, description: 'Public health, medical research, and wellness.' },
  { name: 'Opinions', slug: 'opinions', order: 11, description: 'Editorials, columns, and long-form magazine essays.' },
];

export async function ensureSeedData() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@amarvardan.com').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeThisStrongPassword!2026';

  const settingsExists = await SiteSettings.exists({ key: 'global' });
  if (!settingsExists) {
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
  }

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'Chief Editor',
      slug: 'chief-editor',
      email: adminEmail,
      passwordHash: await hashPassword(adminPassword),
      role: 'super_admin',
      bio: 'Editorial Lead at Amar Vardan Magazine, Lucknow.',
      isActive: true,
    });
  }

  const categoryMap = new Map<string, mongoose.Types.ObjectId>();
  for (const cat of DEFAULT_CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: { ...cat, isActive: true, showInNav: true } },
      { upsert: true, new: true }
    );
    categoryMap.set(cat.slug, doc._id as mongoose.Types.ObjectId);
  }

  const existingArticles = await Article.countDocuments();
  if (existingArticles === 0) {
    const demoArticles = [
      {
        title: 'India Accelerates Digital Public Infrastructure Expansion Across Tier-2 Cities',
        subtitle: 'New state-level corridors aim to bring high-speed civic services and fintech access to millions.',
        slug: 'india-accelerates-digital-public-infrastructure-tier-2-cities',
        shortDescription: 'State governments and technology planners are rolling out next-generation civic networks across emerging urban centers.',
        content: '<p><strong>LUCKNOW:</strong> Civic technology planners across Uttar Pradesh and neighboring states have outlined a fresh roadmap to expand digital public infrastructure into tier-2 and tier-3 cities over the next twenty-four months.</p><h2>Bridging Regional Connectivity</h2><p>Officials noted that interoperable payment rails, cloud-hosted land records, and streamlined municipal portals are reducing citizen turnaround times significantly.</p><blockquote>"Accessible digital infrastructure is the foundation of modern regional commerce and transparent governance."</blockquote><p>Industry observers expect local software enterprises and startups to benefit from open APIs and public-private innovation sandboxes.</p>',
        featuredImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'Digital infrastructure network visualization',
        category: categoryMap.get('national'),
        tags: ['digital india', 'lucknow', 'infrastructure', 'governance'],
        isFeatured: true,
        isBreaking: true,
        isTrending: true,
        status: 'published' as const,
        publishedAt: new Date(),
      },
      {
        title: 'Manufacturing Exports Record Steady Quarterly Momentum Amid Supply Chain Shifts',
        subtitle: 'Electronics, pharmaceuticals, and precision engineering lead export growth.',
        slug: 'manufacturing-exports-steady-quarterly-momentum',
        shortDescription: 'Domestic industrial clusters report stronger order books as global buyers diversify sourcing.',
        content: '<p>Export-oriented manufacturing units have posted resilient quarterly numbers, led by electronics assembly, specialty chemicals, and pharmaceutical formulations.</p><p>Economists point out that improved port turnaround times and dedicated freight corridors are helping Indian exporters stay competitive.</p>',
        featuredImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'Modern business district towers',
        category: categoryMap.get('business'),
        tags: ['economy', 'exports', 'manufacturing'],
        isFeatured: true,
        isTrending: true,
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 3600_000),
      },
      {
        title: 'Parliamentary Committee Reviews AI Governance and Data Privacy Readiness',
        subtitle: 'Lawmakers examine safeguards for citizens, newsrooms, and enterprise software.',
        slug: 'parliamentary-committee-reviews-ai-governance-data-privacy',
        shortDescription: 'Bipartisan panel hears testimony from researchers, legal scholars, and industry leaders.',
        content: '<p>Lawmakers convened this week to evaluate technical standards for algorithmic transparency, synthetic media labeling, and personal data protection.</p><p>Experts emphasized the importance of clear accountability frameworks without stifling domestic research.</p>',
        featuredImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'Technology circuit board macro',
        category: categoryMap.get('technology'),
        tags: ['ai', 'policy', 'cybersecurity'],
        isFeatured: true,
        isEditorsPick: true,
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 7200_000),
      },
      {
        title: 'Domestic Cricket Season Opens With Renewed Focus on Youth Pace Academies',
        subtitle: 'Regional selectors highlight fitness benchmarks and red-ball consistency.',
        slug: 'domestic-cricket-season-youth-pace-academies',
        shortDescription: 'State cricket associations unveil upgraded training facilities ahead of the multi-day calendar.',
        content: '<p>Coaches and former internationals welcomed the emphasis on red-ball endurance and sports science monitoring as the domestic season gets underway.</p>',
        featuredImage: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'Cricket stadium pitch',
        category: categoryMap.get('sports'),
        tags: ['cricket', 'sports', 'india'],
        isTrending: true,
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 10800_000),
      },
      {
        title: 'State Transport Authority Unveils Electric Intercity Bus Fleet Across Key Routes',
        subtitle: 'Zero-emission coaches will connect Lucknow, Kanpur, Varanasi, and Prayagraj.',
        slug: 'state-transport-unveils-electric-intercity-bus-fleet',
        shortDescription: 'Fast-charging depots and digital ticketing rolled out for daily commuters.',
        content: '<p>Commuters across Uttar Pradesh will soon board air-conditioned electric coaches equipped with GPS tracking and contactless fare cards.</p>',
        featuredImage: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'Modern electric intercity bus',
        category: categoryMap.get('politics'),
        tags: ['transport', 'lucknow', 'ev'],
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 14400_000),
      },
      {
        title: 'Global Climate Summit Delegates Finalize Clean Grid Financing Framework',
        subtitle: 'Developing nations secure new concessional credit lines for solar and storage.',
        slug: 'global-climate-summit-clean-grid-financing',
        shortDescription: 'Multilateral lenders pledge faster capital deployment for renewable transmission.',
        content: '<p>Energy ministers concluded talks with a commitment to expand cross-border grid resilience and battery storage investments.</p>',
        featuredImage: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'Solar panels array',
        category: categoryMap.get('international'),
        tags: ['climate', 'energy', 'world'],
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 18000_000),
      },
      {
        title: 'National University Consortium Launches Multidisciplinary Research Fellowships',
        subtitle: 'New grants support young scholars in biotechnology, humanities, and data science.',
        slug: 'national-university-consortium-research-fellowships',
        shortDescription: 'Applications open for 500 doctoral and postdoctoral positions across campuses.',
        content: '<p>The consortium aims to strengthen collaborative research between public universities and regional industry labs.</p>',
        featuredImage: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'University campus library',
        category: categoryMap.get('education'),
        tags: ['education', 'universities', 'research'],
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 21600_000),
      },
    ];

    for (const art of demoArticles) {
      await Article.create({
        ...art,
        author: admin._id,
        readingTime: 3,
      });
    }
  }

  const galleryCount = await GalleryItem.countDocuments();
  if (galleryCount === 0) {
    await GalleryItem.create([
      {
        title: 'Lucknow Heritage & Modern Urban Corridors',
        slug: 'lucknow-heritage-modern-corridors',
        type: 'photo',
        description: 'A visual look at architectural landmarks and evolving cityscapes.',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80',
        createdBy: admin._id,
      },
      {
        title: 'Editorial Briefing: Key Economic Takeaways This Week',
        slug: 'editorial-briefing-economic-takeaways',
        type: 'video',
        description: 'Our business desk summarizes the week in markets and policy.',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80',
        mediaUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        createdBy: admin._id,
      },
    ]);
  }
}
