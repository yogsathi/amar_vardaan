import type { Metadata } from 'next';
import Link from 'next/link';
import { connectDB } from '@/lib/db';
import { LiveBlog } from '@/models/LiveBlog';
import { formatDateTime } from '@/lib/utils';
import { Flame } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Live Blogs & Match Feeds',
  description: 'Minute-by-minute live coverage of breaking events, parliament, business, and sports.',
};

export default async function LiveBlogsListPage() {
  await connectDB();
  const blogs = await LiveBlog.find()
    .sort({ status: 1, updatedAt: -1 })
    .limit(24)
    .populate('category', 'name slug')
    .lean();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="border-b-2 border-[#c8102e] pb-3">
        <h1 className="flex items-center gap-2 font-serif text-3xl font-black uppercase text-neutral-950">
          <Flame className="h-7 w-7 text-[#c8102e]" />
          Live Blogs &amp; Minute-by-Minute Feeds
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Real-time coverage of developing stories, parliamentary debates, and major events.
        </p>
      </div>

      {blogs.length === 0 ? (
        <div className="mt-8 rounded border border-neutral-200 bg-neutral-50 p-10 text-center text-sm text-neutral-600">
          No live blogs active right now.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blogs.map((b) => {
            const cat = b.category as unknown as { name?: string } | null;
            return (
              <Link
                key={String(b._id)}
                href={`/live-blogs/${b.slug}`}
                className="group overflow-hidden rounded-xl border border-neutral-200 bg-white hover:shadow-md transition-shadow"
              >
                <div className="relative aspect-[16/10] bg-neutral-100 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      b.coverImage ||
                      'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80'
                    }
                    alt={b.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <span
                    className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase text-white ${
                      b.status === 'live' ? 'bg-[#c8102e]' : 'bg-neutral-800'
                    }`}
                  >
                    {b.status === 'live' ? '• LIVE' : 'CONCLUDED'}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold uppercase text-[#c8102e]">
                      {cat?.name || 'Live Coverage'}
                    </span>
                    <span className="text-neutral-500">
                      {b.updates?.length || 0} updates
                    </span>
                  </div>
                  <h2 className="mt-1 font-serif text-lg font-bold text-neutral-950 group-hover:text-[#c8102e] line-clamp-2">
                    {b.title}
                  </h2>
                  <p className="mt-2 text-xs text-neutral-500">
                    Updated: {formatDateTime(b.updatedAt)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
