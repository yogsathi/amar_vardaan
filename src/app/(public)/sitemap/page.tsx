import type { Metadata } from 'next';
import Link from 'next/link';
import { connectDB } from '@/lib/db';
import { Category } from '@/models/Category';
import { Article } from '@/models/Article';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'HTML Sitemap',
  description: 'Browse all sections, categories, and recent stories on Amar Vardan Magazine.',
};

export default async function HtmlSitemapPage() {
  await connectDB();
  const [categories, articles] = await Promise.all([
    Category.find({ isActive: true }).sort({ order: 1, name: 1 }).select('name slug').lean(),
    Article.find({ status: 'published' })
      .sort({ publishedAt: -1 })
      .limit(50)
      .select('title slug')
      .lean(),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="border-b-2 border-[#c8102e] pb-3 font-serif text-3xl font-black text-neutral-950">
        Sitemap
      </h1>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          <h2 className="font-serif text-xl font-bold text-neutral-900">Categories</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.map((c) => (
              <li key={String(c._id)}>
                <Link href={`/category/${c.slug}`} className="text-[#c8102e] hover:underline">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>

          <h2 className="mt-8 font-serif text-xl font-bold text-neutral-900">Pages</h2>
          <ul className="mt-3 space-y-2 text-sm text-neutral-700">
            <li><Link href="/latest" className="hover:text-[#c8102e]">Latest News</Link></li>
            <li><Link href="/breaking" className="hover:text-[#c8102e]">Breaking News</Link></li>
            <li><Link href="/photo-gallery" className="hover:text-[#c8102e]">Photo Gallery</Link></li>
            <li><Link href="/video-gallery" className="hover:text-[#c8102e]">Video Gallery</Link></li>
            <li><Link href="/about" className="hover:text-[#c8102e]">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-[#c8102e]">Contact Us</Link></li>
            <li><Link href="/advertise" className="hover:text-[#c8102e]">Advertise With Us</Link></li>
            <li><Link href="/editorial-policy" className="hover:text-[#c8102e]">Editorial Policy</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-[#c8102e]">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-[#c8102e]">Terms &amp; Conditions</Link></li>
            <li><Link href="/disclaimer" className="hover:text-[#c8102e]">Disclaimer</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-serif text-xl font-bold text-neutral-900">Recent Articles</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {articles.map((a) => (
              <li key={String(a._id)}>
                <Link href={`/news/${a.slug}`} className="text-neutral-800 hover:text-[#c8102e]">
                  {a.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
