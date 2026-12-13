import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { connectDB } from '@/lib/db';
import { LiveBlog } from '@/models/LiveBlog';
import { formatDateTime } from '@/lib/utils';
import { AdSlot } from '@/components/public/AdSlot';
import { Flame, ChevronRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const blog = await LiveBlog.findOne({ slug }).select('title summary').lean();
  if (!blog) return { title: 'Live Blog Not Found' };
  return { title: `${blog.title} — Live Updates`, description: blog.summary };
}

export default async function LiveBlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connectDB();
  const blog = await LiveBlog.findOne({ slug })
    .populate('category', 'name slug')
    .populate('updates.postedBy', 'name')
    .lean();

  if (!blog) notFound();

  const cat = blog.category as unknown as { name?: string; slug?: string } | null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-neutral-500">
        <Link href="/" className="hover:text-[#c8102e]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/live-blogs" className="hover:text-[#c8102e]">
          Live Blogs
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-neutral-800">{blog.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-black uppercase text-white ${
                blog.status === 'live' ? 'bg-[#c8102e]' : 'bg-neutral-700'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              {blog.status === 'live' ? 'LIVE UPDATES' : 'CONCLUDED'}
            </span>
            {cat?.name && (
              <span className="text-xs font-bold uppercase text-[#c8102e]">{cat.name}</span>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-black text-neutral-950 leading-tight">
            {blog.title}
          </h1>
          {blog.summary && <p className="mt-3 text-base text-neutral-600">{blog.summary}</p>}

          {blog.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={blog.coverImage}
              alt={blog.title}
              className="mt-5 w-full max-h-[420px] rounded-xl object-cover"
            />
          )}

          {/* Minute-by-Minute Timeline */}
          <div className="mt-8 border-l-2 border-[#c8102e] pl-6 space-y-6">
            {blog.updates.length === 0 ? (
              <p className="text-sm text-neutral-500">
                Live updates will appear here shortly as our desk reports them.
              </p>
            ) : (
              blog.updates.map((upd, idx) => {
                const author = upd.postedBy as unknown as { name?: string } | null;
                return (
                  <div
                    key={String(upd._id || idx)}
                    className={`relative rounded-xl border p-4 ${
                      upd.isKeyEvent
                        ? 'border-red-300 bg-red-50/50'
                        : 'border-neutral-200 bg-white'
                    }`}
                  >
                    <span className="absolute -left-[31px] top-5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#c8102e]" />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 mb-1.5">
                      <span className="font-bold text-[#c8102e]">
                        {formatDateTime(upd.postedAt)}
                      </span>
                      {upd.isKeyEvent && (
                        <span className="rounded bg-[#c8102e] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          Key Event
                        </span>
                      )}
                    </div>
                    {upd.title && (
                      <h3 className="font-serif text-lg font-bold text-neutral-950 mb-1">
                        {upd.title}
                      </h3>
                    )}
                    <p className="text-sm leading-relaxed text-neutral-800 whitespace-pre-line">
                      {upd.content}
                    </p>
                    {author?.name && (
                      <p className="mt-2 text-[11px] font-semibold text-neutral-500">
                        Posted by {author.name}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <AdSlot placement="sidebar" />
        </aside>
      </div>
    </div>
  );
}
