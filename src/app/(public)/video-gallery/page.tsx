import type { Metadata } from 'next';
import { connectDB } from '@/lib/db';
import { GalleryItem } from '@/models/GalleryItem';
import { PlayCircle } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Video Gallery',
  description: 'Watch news briefings, interviews, and special video reports on Amar Vardan Magazine.',
};

export default async function VideoGalleryPage() {
  await connectDB();
  const items = await GalleryItem.find({ type: 'video', isPublished: true })
    .sort({ publishedAt: -1 })
    .limit(30)
    .lean();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="border-b-2 border-[#c8102e] pb-3">
        <h1 className="flex items-center gap-2 font-serif text-3xl font-black uppercase text-neutral-950">
          <PlayCircle className="h-7 w-7 text-[#c8102e]" />
          Video News &amp; Reports
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Video dispatches, ground reports, and editorial briefings.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded border border-neutral-200 bg-neutral-50 p-10 text-center text-sm text-neutral-600">
          No video reports published yet.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={String(item._id)} className="overflow-hidden rounded border border-neutral-200 bg-neutral-950 text-white">
              {item.mediaUrl && item.mediaUrl.includes('youtube.com/embed') ? (
                <div className="aspect-video w-full">
                  <iframe
                    src={item.mediaUrl}
                    title={item.title}
                    className="h-full w-full"
                    allowFullScreen
                  />
                </div>
              ) : (
                <a
                  href={item.mediaUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative block aspect-video overflow-hidden"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-85"
                  />
                  <PlayCircle className="absolute inset-0 m-auto h-12 w-12 text-white" />
                </a>
              )}
              <div className="p-4">
                <h2 className="font-serif text-lg font-bold">{item.title}</h2>
                {item.description && (
                  <p className="mt-1.5 text-sm text-neutral-400">{item.description}</p>
                )}
                <p className="mt-2 text-xs text-neutral-500">{formatDate(item.publishedAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
