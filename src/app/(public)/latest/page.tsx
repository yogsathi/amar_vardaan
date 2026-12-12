import type { Metadata } from 'next';
import Link from 'next/link';
import { connectDB } from '@/lib/db';
import { Article } from '@/models/Article';
import { ArticleCard } from '@/components/public/ArticleCard';
import { AdSlot } from '@/components/public/AdSlot';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Latest News',
  description: 'Read the latest verified news headlines and updates from Amar Vardan Magazine.',
};

export default async function LatestNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam || 1));
  const limit = 12;

  await connectDB();
  const [articles, total] = await Promise.all([
    Article.find({ status: 'published' })
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-content -revisions')
      .populate('category', 'name slug')
      .populate('author', 'name slug')
      .lean(),
    Article.countDocuments({ status: 'published' }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="border-b-2 border-[#c8102e] pb-3">
        <h1 className="font-serif text-3xl font-black uppercase text-neutral-950">Latest News</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Real-time coverage across national affairs, economy, technology, culture, and sports.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 divide-y divide-neutral-200">
          {articles.map((art) => (
            <ArticleCard
              key={String(art._id)}
              article={{
                _id: String(art._id),
                title: art.title,
                slug: art.slug,
                shortDescription: art.shortDescription,
                featuredImage: art.featuredImage,
                featuredImageAlt: art.featuredImageAlt,
                publishedAt: art.publishedAt ? new Date(art.publishedAt).toISOString() : undefined,
                isBreaking: art.isBreaking,
                category: art.category as unknown as { name: string; slug: string } | null,
                author: art.author as unknown as { name: string; slug: string } | null,
              }}
              variant="horizontal"
            />
          ))}

          {totalPages > 1 && (
            <div className="pt-6 flex items-center justify-center gap-3">
              {page > 1 && (
                <Link
                  href={`/latest?page=${page - 1}`}
                  className="rounded border border-neutral-300 px-4 py-2 text-sm font-semibold hover:border-[#c8102e]"
                >
                  Previous
                </Link>
              )}
              <span className="text-sm text-neutral-600">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link
                  href={`/latest?page=${page + 1}`}
                  className="rounded border border-neutral-300 px-4 py-2 text-sm font-semibold hover:border-[#c8102e]"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <AdSlot placement="sidebar" />
        </aside>
      </div>
    </div>
  );
}
