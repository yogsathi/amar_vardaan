import type { Metadata } from 'next';
import { connectDB } from '@/lib/db';
import { GalleryItem } from '@/models/GalleryItem';
import { toYouTubeEmbedUrl } from '@/lib/youtube';
import { PlayCircle } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'वीडियो गैलरी | Video Gallery',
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
          वीडियो न्यूज़ व रिपोर्ट्स (Video Gallery)
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          ताज़ा वीडियो रिपोर्ट्स, ग्राउंड कवरेज और संपादकीय विश्लेषण।
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded border border-neutral-200 bg-neutral-50 p-10 text-center text-sm text-neutral-600">
          अभी कोई वीडियो प्रकाशित नहीं किया गया है।
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const ytEmbed = item.mediaUrl ? toYouTubeEmbedUrl(item.mediaUrl, false) : null;
            const isMp4 = Boolean(item.mediaUrl && !ytEmbed && !item.mediaUrl.includes('dQw4w9WgXcQ'));

            return (
              <div
                key={String(item._id)}
                className="overflow-hidden rounded-lg border border-neutral-200 bg-neutral-950 text-white shadow-sm"
              >
                {ytEmbed ? (
                  <div className="relative aspect-video w-full bg-black">
                    <iframe
                      src={ytEmbed}
                      title={item.title}
                      width="100%"
                      height="100%"
                      allow="encrypted-media; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  </div>
                ) : isMp4 ? (
                  <div className="relative aspect-video w-full bg-black">
                    <video
                      src={item.mediaUrl}
                      poster={item.thumbnailUrl || undefined}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="relative aspect-video w-full overflow-hidden bg-neutral-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-85"
                    />
                    <PlayCircle className="absolute inset-0 m-auto h-12 w-12 text-white/90" />
                  </div>
                )}

                <div className="p-4">
                  <h2 className="font-serif text-lg font-bold leading-snug">{item.title}</h2>
                  {item.description && (
                    <p className="mt-1.5 text-sm text-neutral-300 line-clamp-3">
                      {item.description}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-neutral-500">{formatDate(item.publishedAt)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
