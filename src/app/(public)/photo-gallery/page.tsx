import type { Metadata } from 'next';
import { connectDB } from '@/lib/db';
import { GalleryItem } from '@/models/GalleryItem';
import { Camera } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Photo Gallery',
  description: 'Editorial photojournalism, visual stories, and event galleries on Amar Vardan Magazine.',
};

export default async function PhotoGalleryPage() {
  await connectDB();
  const items = await GalleryItem.find({ type: 'photo', isPublished: true })
    .sort({ publishedAt: -1 })
    .limit(30)
    .lean();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="border-b-2 border-[#c8102e] pb-3">
        <h1 className="flex items-center gap-2 font-serif text-3xl font-black uppercase text-neutral-950">
          <Camera className="h-7 w-7 text-[#c8102e]" />
          Photo Gallery
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Photojournalism and visual dispatches from across India and the world.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded border border-neutral-200 bg-neutral-50 p-10 text-center text-sm text-neutral-600">
          No photo galleries published yet.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={String(item._id)} className="overflow-hidden rounded border border-neutral-200 bg-white">
              <div className="aspect-[16/10] overflow-hidden bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <h2 className="font-serif text-lg font-bold text-neutral-900">{item.title}</h2>
                {item.description && (
                  <p className="mt-1.5 text-sm text-neutral-600">{item.description}</p>
                )}
                <p className="mt-2 text-xs text-neutral-400">{formatDate(item.publishedAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
