import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import { Category } from '@/models/Category';
import { Article } from '@/models/Article';
import { ArticleCard } from '@/components/public/ArticleCard';
import { AdSlot } from '@/components/public/AdSlot';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const category = await Category.findOne({ slug, isActive: true }).lean();
  if (!category) return { title: 'Category Not Found' };

  return {
    title: category.seoTitle || `${category.name} News`,
    description:
      category.seoDescription ||
      category.description ||
      `Latest ${category.name} news, analysis, and reports from Amar Vardan Magazine.`,
    alternates: {
      canonical: category.canonicalUrl || `${env.SITE_URL}/category/${category.slug}`,
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam || 1));
  const limit = 12;

  await connectDB();
  const category = await Category.findOne({ slug, isActive: true }).lean();
  if (!category) notFound();

  const subcategories = await Category.find({ parent: category._id, isActive: true })
    .sort({ order: 1 })
    .lean();

  const filter = {
    status: 'published',
    $or: [{ category: category._id }, { subcategory: category._id }],
  };

  const [articles, total] = await Promise.all([
    Article.find(filter)
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-content -revisions')
      .populate('category', 'name slug')
      .populate('author', 'name slug')
      .lean(),
    Article.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="border-b-2 border-[#c8102e] pb-4">
        <h1 className="font-serif text-3xl font-black uppercase tracking-tight text-neutral-950">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-2 max-w-3xl text-sm text-neutral-600">{category.description}</p>
        )}
        {subcategories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {subcategories.map((sub) => (
              <Link
                key={String(sub._id)}
                href={`/category/${sub.slug}`}
                className="rounded-full border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e]"
              >
                {sub.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {articles.length === 0 ? (
            <div className="rounded border border-neutral-200 bg-neutral-50 p-8 text-center text-sm text-neutral-600">
              No published stories in {category.name} yet.
            </div>
          ) : (
            <div className="divide-y divide-neutral-200">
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
                    publishedAt: art.publishedAt
                      ? new Date(art.publishedAt).toISOString()
                      : undefined,
                    isBreaking: art.isBreaking,
                    category: art.category as unknown as { name: string; slug: string } | null,
                    author: art.author as unknown as { name: string; slug: string } | null,
                  }}
                  variant="horizontal"
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {page > 1 && (
                <Link
                  href={`/category/${slug}?page=${page - 1}`}
                  className="rounded border border-neutral-300 px-4 py-2 text-sm font-semibold hover:border-[#c8102e]"
                >
                  Previous
                </Link>
              )}
              <span className="px-3 text-sm text-neutral-600">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link
                  href={`/category/${slug}?page=${page + 1}`}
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
