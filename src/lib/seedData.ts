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
  await Article.syncIndexes().catch(() => {});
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

  const existingEn = await Article.countDocuments({ language: 'en' });
  if (existingEn === 0) {
    // Tag any legacy English articles if present
    await Article.updateMany(
      { slug: { $not: /-hi$/ }, language: { $exists: false } },
      { $set: { language: 'en' } }
    ).catch(() => {});
    const enDemoArticles = [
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
        language: 'en' as const,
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
        language: 'en' as const,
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
        language: 'en' as const,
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
        language: 'en' as const,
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
        language: 'en' as const,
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
        language: 'en' as const,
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
        language: 'en' as const,
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 21600_000),
      },
    ];

    for (const art of enDemoArticles) {
      const exists = await Article.exists({ slug: art.slug });
      if (!exists) {
        await Article.create({ ...art, author: admin._id, readingTime: 3 });
      }
    }
  }

  const existingHi = await Article.countDocuments({ language: 'hi' });
  if (existingHi === 0) {
    await Article.updateMany(
      { slug: /-hi$/ },
      { $set: { language: 'hi' } }
    ).catch(() => {});
    const hiDemoArticles = [
      {
        title: 'लखनऊ समेत उत्तर प्रदेश के प्रमुख शहरों में डिजिटल पब्लिक इंफ्रास्ट्रक्चर का तेज़ विस्तार',
        subtitle: 'नागरिक सेवाओं, ऑनलाइन भुगतान और स्मार्ट ट्रैफिक प्रणाली को नई गति मिलेगी।',
        slug: 'lucknow-up-digital-public-infrastructure-expansion-hi',
        shortDescription: 'राज्य सरकार और तकनीकी संस्थानों ने अगले दो वर्षों में टियर-2 और टियर-3 शहरों में डिजिटल सेवाएं मजबूत करने का रोडमैप जारी किया।',
        content: '<p><strong>लखनऊ:</strong> उत्तर प्रदेश के प्रमुख शहरों में डिजिटल पब्लिक इंफ्रास्ट्रक्चर को और सुदृढ़ करने के लिए नई कार्ययोजना शुरू की गई है। इसके तहत नगर निगम सेवाएं, भूमि अभिलेख और डिजिटल भुगतान नेटवर्क एक ही मंच पर जुड़ेंगे।</p><h2>नागरिकों को सीधा लाभ</h2><p>अधिकारियों के अनुसार, ऑनलाइन पोर्टल और त्वरित सेवा केंद्रों से प्रमाणपत्र व अनुमति प्रक्रियाओं का समय काफी कम हो गया है।</p>',
        featuredImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'डिजिटल इंफ्रास्ट्रक्चर नेटवर्क',
        category: categoryMap.get('national'),
        tags: ['डिजिटल इंडिया', 'लखनऊ', 'उत्तर प्रदेश', 'प्रशासन'],
        language: 'hi' as const,
        isFeatured: true,
        isBreaking: true,
        isTrending: true,
        status: 'published' as const,
        publishedAt: new Date(),
      },
      {
        title: 'विनिर्माण और इलेक्ट्रॉनिक्स निर्यात में तिमाही आधार पर मजबूत उछाल, नए औद्योगिक क्लस्टर सक्रिय',
        subtitle: 'फार्मा, ऑटो कंपोनेंट्स और इलेक्ट्रॉनिक्स क्षेत्र ने निर्यात वृद्धि में निभाई प्रमुख भूमिका।',
        slug: 'manufacturing-exports-quarterly-growth-hi',
        shortDescription: 'वैश्विक आपूर्ति श्रृंखला में भारत की हिस्सेदारी बढ़ने से घरेलू औद्योगिक इकाइयों को नए ऑर्डर मिल रहे हैं।',
        content: '<p>चालू तिमाही में घरेलू विनिर्माण क्षेत्र और निर्यात इकाइयों ने उत्साहजनक प्रदर्शन दर्ज किया है। विशेष आर्थिक क्षेत्रों और फ्रेट कॉरिडोर के विस्तार से लॉजिस्टिक्स लागत में कमी आई है।</p>',
        featuredImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'व्यापार एवं औद्योगिक केंद्र',
        category: categoryMap.get('business'),
        tags: ['अर्थव्यवस्था', 'व्यापार', 'निर्यात'],
        language: 'hi' as const,
        isFeatured: true,
        isTrending: true,
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 3600_000),
      },
      {
        title: 'एआई गवर्नेंस और डेटा सुरक्षा मानकों पर संसदीय समिति की महत्वपूर्ण समीक्षा बैठक',
        subtitle: 'नागरिकों की निजता, डिजिटल मीडिया और तकनीकी स्टार्टअप्स के लिए संतुलित ढांचे पर चर्चा।',
        slug: 'parliamentary-committee-ai-governance-data-privacy-hi',
        shortDescription: 'विशेषज्ञों और नीति निर्माताओं ने पारदर्शी एल्गोरिदम और साइबर सुरक्षा मानकों पर अपने सुझाव रखे।',
        content: '<p>नई दिल्ली में आयोजित बैठक में तकनीकी विशेषज्ञों ने डेटा सुरक्षा, सिंथेटिक मीडिया की पहचान और सुरक्षित क्लाउड ढांचे पर विस्तृत प्रस्तुति दी।</p>',
        featuredImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'तकनीक एवं एआई सुरक्षा',
        category: categoryMap.get('technology'),
        tags: ['एआई', 'तकनीक', 'साइबर सुरक्षा'],
        language: 'hi' as const,
        isFeatured: true,
        isEditorsPick: true,
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 7200_000),
      },
      {
        title: 'घरेलू क्रिकेट सत्र का आगाज़: युवा तेज़ गेंदबाज़ों और फिटनेस मानकों पर विशेष ध्यान',
        subtitle: 'राज्य क्रिकेट संघों ने आधुनिक प्रशिक्षण केंद्रों और स्पोर्ट्स साइंस लैब का विस्तार किया।',
        slug: 'domestic-cricket-season-youth-academies-hi',
        shortDescription: 'आगामी रणजी और घरेलू प्रतियोगिताओं से पहले युवा खिलाड़ियों के लिए विशेष शिविर आयोजित।',
        content: '<p>पूर्व खिलाड़ियों और चयनकर्ताओं ने लाल गेंद के क्रिकेट में निरंतरता और युवा तेज़ गेंदबाज़ों के कार्यभार प्रबंधन पर विशेष जोर दिया है।</p>',
        featuredImage: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'क्रिकेट स्टेडियम',
        category: categoryMap.get('sports'),
        tags: ['क्रिकेट', 'खेल', 'भारत'],
        language: 'hi' as const,
        isTrending: true,
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 10800_000),
      },
      {
        title: 'लखनऊ-कानपुर-वाराणसी रूट पर नई इलेक्ट्रिक इंटरसिटी बस सेवा की शुरुआत',
        subtitle: 'शून्य-प्रदूषण वातानुकूलित बसों में जीपीएस ट्रैकिंग और डिजिटल टिकटिंग की सुविधा।',
        slug: 'up-electric-intercity-bus-fleet-hi',
        shortDescription: 'दैनिक यात्रियों के लिए प्रमुख राजमार्गों पर फास्ट-चार्जिंग स्टेशन और आरामदायक सफर।',
        content: '<p>राज्य परिवहन निगम ने प्रमुख इंटरसिटी मार्गों पर नई इलेक्ट्रिक बसें उतारकर हरित परिवहन की दिशा में बड़ा कदम उठाया है।</p>',
        featuredImage: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'इलेक्ट्रिक इंटरसिटी बस',
        category: categoryMap.get('politics'),
        tags: ['परिवहन', 'लखनऊ', 'ईवी'],
        language: 'hi' as const,
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 14400_000),
      },
      {
        title: 'वैश्विक जलवायु सम्मेलन में स्वच्छ ऊर्जा ग्रिड और सौर भंडारण के लिए नए वित्तीय ढांचे पर सहमति',
        subtitle: 'विकासशील देशों को नवीकरणीय ऊर्जा परियोजनाओं के लिए रियायती ऋण उपलब्ध होगा।',
        slug: 'global-climate-summit-clean-grid-hi',
        shortDescription: 'अंतरराष्ट्रीय ऊर्जा मंत्रियों ने सीमा-पार ग्रिड और बैटरी स्टोरेज निवेश बढ़ाने का संकल्प लिया।',
        content: '<p>सम्मेलन में शामिल प्रतिनिधियों ने सौर व पवन ऊर्जा के भंडारण तथा आधुनिक पावर ग्रिड के विस्तार पर साझा सहमति जताई।</p>',
        featuredImage: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'सौर ऊर्जा पैनल',
        category: categoryMap.get('international'),
        tags: ['जलवायु', 'ऊर्जा', 'विश्व'],
        language: 'hi' as const,
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 18000_000),
      },
      {
        title: 'राष्ट्रीय विश्वविद्यालय संघ ने शुरू की 500 नई बहु-विषयक शोध फेलोशिप',
        subtitle: 'बायोटेक्नोलॉजी, डेटा साइंस और मानविकी के युवा शोधकर्ताओं को मिलेगा अनुदान।',
        slug: 'national-university-research-fellowships-hi',
        shortDescription: 'देशभर के प्रमुख विश्वविद्यालयों में डॉक्टोरल और पोस्टडॉक्टोरल शोध के लिए आवेदन खुले।',
        content: '<p>इस पहल का उद्देश्य सार्वजनिक विश्वविद्यालयों और क्षेत्रीय उद्योग प्रयोगशालाओं के बीच संयुक्त अनुसंधान को बढ़ावा देना है।</p>',
        featuredImage: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80',
        featuredImageAlt: 'विश्वविद्यालय परिसर',
        category: categoryMap.get('education'),
        tags: ['शिक्षा', 'विश्वविद्यालय', 'शोध'],
        language: 'hi' as const,
        status: 'published' as const,
        publishedAt: new Date(Date.now() - 21600_000),
      },
    ];

    for (const art of hiDemoArticles) {
      const exists = await Article.exists({ slug: art.slug });
      if (!exists) {
        await Article.create({ ...art, author: admin._id, readingTime: 3 });
      }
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
        mediaUrl: '',
        createdBy: admin._id,
      },
    ]);
  }
}
