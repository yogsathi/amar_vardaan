import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { Article } from '@/models/Article';
import { ArticleCard } from '@/components/public/ArticleCard';
import { getRoleLabel, type UserRole } from '@/lib/rbac';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const author = await User.findOne({ slug, isActive: true }).select('name bio').lean();
  if (!author) return { title: 'Author Not Found' };

  return {
    title: `${author.name} - Author Profile`,
    description: author.bio || `Articles and reports written by ${author.name} on Amar Vardan Magazine.`,
    alternates: { canonical: `${env.SITE_URL}/author/${slug}` },
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connectDB();
  const author = await User.findOne({ slug, isActive: true })
    .select('name slug role bio avatar socialLinks')
    .lean();

  if (!author) notFound();

  const articles = await Article.find({ author: author._id, status: 'published' })
    .sort({ publishedAt: -1 })
    .limit(24)
    .select('-content -revisions')
    .populate('category', 'name slug')
    .populate('author', 'name slug')
    .lean();

  const authorLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: author.name,
    url: `${env.SITE_URL}/author/${author.slug}`,
    description: author.bio || undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(authorLd) }}
      />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="rounded border border-neutral-200 bg-neutral-50 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#c8102e] text-white font-serif text-2xl font-black">
            {author.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#c8102e]">
              {getRoleLabel(author.role as UserRole)}
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-black text-neutral-950">
              {author.name}
            </h1>
            {author.bio && <p className="mt-2 max-w-3xl text-sm text-neutral-600">{author.bio}</p>}
          </div>
        </div>

        <h2 className="mt-8 border-b-2 border-neutral-900 pb-2 font-serif text-xl font-black uppercase">
          Published Stories ({articles.length})
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                category: art.category as unknown as { name: string; slug: string } | null,
                author: art.author as unknown as { name: string; slug: string } | null,
              }}
              variant="grid"
            />
          ))}
        </div>
      </div>
    </>
  );
}
