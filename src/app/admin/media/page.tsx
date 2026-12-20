'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';
import { toYouTubeThumbnail, extractYouTubeId } from '@/lib/youtube';
import { Upload, Trash2, Copy, Camera, Image as ImageIcon, Video as VideoIcon, PlayCircle } from 'lucide-react';

interface MediaDoc {
  _id: string;
  title: string;
  url: string;
  resourceType: 'image' | 'video';
  altText: string;
  sizeBytes: number;
}

interface GalleryDoc {
  _id: string;
  title: string;
  type: 'photo' | 'video';
  thumbnailUrl: string;
  mediaUrl: string;
  description?: string;
}

export default function AdminMediaPage() {
  const [tab, setTab] = useState<'media' | 'video' | 'gallery'>('video');
  const [items, setItems] = useState<MediaDoc[]>([]);
  const [gallery, setGallery] = useState<GalleryDoc[]>([]);
  const [q, setQ] = useState('');
  const [uploading, setUploading] = useState(false);
  const [videoUploading, setVideoUploading] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<'thumbnail' | 'video' | null>(null);

  const [galleryForm, setGalleryForm] = useState({
    title: '',
    type: 'photo' as 'photo' | 'video',
    thumbnailUrl: '',
    mediaUrl: '',
    description: '',
  });

  const [videoForm, setVideoForm] = useState({
    title: '',
    mediaUrl: '',
    thumbnailUrl: '',
    description: '',
  });

  const loadMedia = async () => {
    const res = await fetch(`/api/media?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    if (data.success) setItems(data.data.items || []);
  };

  const loadGallery = async () => {
    const res = await fetch('/api/gallery?scope=admin');
    const data = await res.json();
    if (data.success) setGallery(data.data.items || []);
  };

  useEffect(() => {
    loadMedia();
    loadGallery();
  }, [q]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name.replace(/\.[^/.]+$/, ''));
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (!data.success) alert(data.error || 'Upload failed');
      else loadMedia();
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMedia = async (id: string) => {
    if (!confirm('Delete this media file permanently?')) return;
    await fetch(`/api/media/${id}`, { method: 'DELETE' });
    loadMedia();
  };

  const handleCreateGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(galleryForm),
    });
    const data = await res.json();
    if (data.success) {
      setGalleryForm({ title: '', type: 'photo', thumbnailUrl: '', mediaUrl: '', description: '' });
      loadGallery();
    } else {
      alert(data.error || 'Failed to add gallery item');
    }
  };

  const handleDirectVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', videoForm.title || file.name.replace(/\.[^/.]+$/, ''));
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success && data.data?.media?.url) {
        setVideoForm((prev) => ({
          ...prev,
          mediaUrl: data.data.media.url,
          title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
        }));
        loadMedia();
      } else {
        alert(data.error || 'Video upload failed');
      }
    } finally {
      setVideoUploading(false);
    }
  };

  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoForm.mediaUrl.trim()) {
      alert('Please upload a video, choose from Media, or paste a YouTube link.');
      return;
    }
    const autoThumb =
      videoForm.thumbnailUrl.trim() ||
      toYouTubeThumbnail(videoForm.mediaUrl) ||
      '/images/amar-vardan-logo.png';

    const res = await fetch('/api/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: videoForm.title,
        type: 'video',
        mediaUrl: videoForm.mediaUrl.trim(),
        thumbnailUrl: autoThumb,
        description: videoForm.description,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setVideoForm({ title: '', mediaUrl: '', thumbnailUrl: '', description: '' });
      loadGallery();
    } else {
      alert(data.error || 'Failed to publish video');
    }
  };

  const videoItems = gallery.filter((g) => g.type === 'video');

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="font-serif text-2xl font-black text-neutral-950">Media, Videos &amp; Galleries</h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('video')}
            className={`inline-flex items-center gap-1.5 rounded px-4 py-2 text-xs font-bold uppercase ${
              tab === 'video' ? 'bg-[#c8102e] text-white' : 'bg-white border border-neutral-300'
            }`}
          >
            <PlayCircle className="h-3.5 w-3.5" /> Video News (Upload / YouTube)
          </button>
          <button
            type="button"
            onClick={() => setTab('media')}
            className={`rounded px-4 py-2 text-xs font-bold uppercase ${
              tab === 'media' ? 'bg-[#c8102e] text-white' : 'bg-white border border-neutral-300'
            }`}
          >
            Media Library
          </button>
          <button
            type="button"
            onClick={() => setTab('gallery')}
            className={`rounded px-4 py-2 text-xs font-bold uppercase ${
              tab === 'gallery' ? 'bg-[#c8102e] text-white' : 'bg-white border border-neutral-300'
            }`}
          >
            Photo Galleries
          </button>
        </div>
      </div>

      {tab === 'video' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateVideo}
            className="lg:col-span-5 rounded-lg border border-neutral-200 bg-white p-5 space-y-4 h-fit"
          >
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-neutral-950">
              <PlayCircle className="h-5 w-5 text-[#c8102e]" />
              Add Video News (Homepage + Video Gallery)
            </h2>
            <p className="text-xs text-neutral-500">
              Upload an MP4/WebM video from your device or Media Library, OR paste any YouTube link. Published videos appear on both the Homepage Video Scrollbar and Video Gallery.
            </p>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Video Headline / Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. लखनऊ विकास परियोजना पर विशेष रिपोर्ट"
                value={videoForm.title}
                onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 space-y-2.5">
              <span className="block text-xs font-bold text-neutral-700">
                Video Source (Upload / Media Library / YouTube Link) *
              </span>
              <div className="grid grid-cols-2 gap-2">
                <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded bg-neutral-900 px-3 py-2 text-xs font-bold text-white hover:bg-[#c8102e]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{videoUploading ? 'Uploading...' : 'Upload Video'}</span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleDirectVideoUpload}
                    className="hidden"
                    disabled={videoUploading}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setPickerTarget('video')}
                  className="inline-flex items-center justify-center gap-1.5 rounded border border-neutral-900 bg-white px-3 py-2 text-xs font-bold text-neutral-900 hover:bg-neutral-900 hover:text-white"
                >
                  <VideoIcon className="h-3.5 w-3.5" /> Choose Media
                </button>
              </div>
              <input
                type="text"
                placeholder="Or paste YouTube Link (youtube.com/watch?v=... or youtu.be/...)"
                value={videoForm.mediaUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  const ytThumb = toYouTubeThumbnail(val);
                  setVideoForm((prev) => ({
                    ...prev,
                    mediaUrl: val,
                    thumbnailUrl: prev.thumbnailUrl || ytThumb || '',
                  }));
                }}
                className="w-full rounded border border-neutral-300 bg-white px-3 py-2 text-xs"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-neutral-700">
                  Thumbnail Image (Auto for YouTube)
                </label>
                <button
                  type="button"
                  onClick={() => setPickerTarget('thumbnail')}
                  className="text-[11px] font-bold text-[#c8102e] hover:underline"
                >
                  Choose / Upload Thumbnail
                </button>
              </div>
              <input
                type="text"
                placeholder="Thumbnail URL (auto-filled for YouTube links)"
                value={videoForm.thumbnailUrl}
                onChange={(e) => setVideoForm({ ...videoForm, thumbnailUrl: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Video Content / Description
              </label>
              <textarea
                rows={3}
                placeholder="Write a short description or news context for this video..."
                value={videoForm.description}
                onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24]"
            >
              Publish Video to Site
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-serif text-lg font-bold text-neutral-950">
              Published Videos ({videoItems.length})
            </h2>
            {videoItems.length === 0 ? (
              <div className="rounded border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
                No videos published yet. Add one on the left!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {videoItems.map((g) => {
                  const isYt = Boolean(extractYouTubeId(g.mediaUrl || ''));
                  return (
                    <div
                      key={g._id}
                      className="rounded-lg border border-neutral-200 bg-white overflow-hidden shadow-2xs"
                    >
                      <div className="relative aspect-video bg-neutral-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={g.thumbnailUrl}
                          alt={g.title}
                          className="h-full w-full object-cover opacity-90"
                        />
                        <span className="absolute top-2 left-2 rounded bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white">
                          {isYt ? 'YouTube' : 'Video File'}
                        </span>
                      </div>
                      <div className="p-3 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-neutral-900 line-clamp-2">{g.title}</p>
                          {g.description && (
                            <p className="mt-1 text-xs text-neutral-500 line-clamp-2">
                              {g.description}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/gallery?id=${g._id}`, { method: 'DELETE' });
                            loadGallery();
                          }}
                          title="Delete Video"
                          className="shrink-0 p-1 text-neutral-400 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : tab === 'media' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded border border-neutral-200 bg-white p-4">
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search media by title or alt text..."
              className="w-full sm:w-72 rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded bg-[#c8102e] px-4 py-2 text-sm font-bold text-white hover:bg-[#9e0c24]">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload Image / Video'}
              <input
                type="file"
                accept="image/*,video/mp4,video/webm"
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((m) => (
              <div key={m._id} className="overflow-hidden rounded border border-neutral-200 bg-white">
                <div className="aspect-video bg-neutral-100">
                  {m.resourceType === 'video' ? (
                    <video src={m.url} controls className="h-full w-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.url} alt={m.altText || m.title} className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm truncate">{m.title}</p>
                  <p className="text-[11px] text-neutral-500">
                    {m.resourceType.toUpperCase()} &bull; {Math.round(m.sizeBytes / 1024)} KB
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(m.url)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#c8102e] hover:underline"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy URL
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMedia(m._id)}
                      className="text-neutral-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateGallery}
            className="lg:col-span-4 rounded border border-neutral-200 bg-white p-5 space-y-3 h-fit"
          >
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold">
              <Camera className="h-5 w-5 text-[#c8102e]" /> Add Gallery Item
            </h2>
            <input
              type="text"
              required
              placeholder="Title *"
              value={galleryForm.title}
              onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <select
              value={galleryForm.type}
              onChange={(e) =>
                setGalleryForm({ ...galleryForm, type: e.target.value as 'photo' | 'video' })
              }
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            >
              <option value="photo">Photo Gallery</option>
              <option value="video">Video News</option>
            </select>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setPickerTarget('thumbnail')}
                className="inline-flex w-full items-center justify-center gap-2 rounded bg-neutral-900 py-2 text-xs font-bold uppercase text-white hover:bg-[#c8102e]"
              >
                <ImageIcon className="h-4 w-4" />
                Select / Upload Thumbnail (WebP)
              </button>
              <input
                type="text"
                required
                placeholder="Thumbnail Image URL *"
                value={galleryForm.thumbnailUrl}
                onChange={(e) => setGalleryForm({ ...galleryForm, thumbnailUrl: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-1.5 text-xs"
              />
            </div>
            {galleryForm.type === 'video' && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setPickerTarget('video')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded border border-neutral-900 py-2 text-xs font-bold uppercase text-neutral-900 hover:bg-neutral-900 hover:text-white"
                >
                  <VideoIcon className="h-4 w-4" />
                  Select / Upload Video from Media
                </button>
                <input
                  type="text"
                  placeholder="Video URL / YouTube Embed URL"
                  value={galleryForm.mediaUrl}
                  onChange={(e) => setGalleryForm({ ...galleryForm, mediaUrl: e.target.value })}
                  className="w-full rounded border border-neutral-300 px-3 py-1.5 text-xs"
                />
              </div>
            )}
            <textarea
              rows={2}
              placeholder="Description"
              value={galleryForm.description}
              onChange={(e) => setGalleryForm({ ...galleryForm, description: e.target.value })}
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded bg-[#c8102e] py-2 text-sm font-bold text-white hover:bg-[#9e0c24]"
            >
              Publish to Gallery
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {gallery.map((g) => (
              <div key={g._id} className="rounded border border-neutral-200 bg-white overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.thumbnailUrl} alt={g.title} className="h-40 w-full object-cover" />
                <div className="p-3 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-[#c8102e]">{g.type}</span>
                    <p className="font-semibold text-sm">{g.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/gallery?id=${g._id}`, { method: 'DELETE' });
                      loadGallery();
                    }}
                    className="text-neutral-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <MediaPickerModal
        open={pickerTarget !== null}
        initialType={pickerTarget === 'video' ? 'video' : 'image'}
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (pickerTarget === 'thumbnail') {
            if (tab === 'video') {
              setVideoForm((prev) => ({ ...prev, thumbnailUrl: url }));
            } else {
              setGalleryForm((prev) => ({ ...prev, thumbnailUrl: url }));
            }
          } else if (pickerTarget === 'video') {
            if (tab === 'video') {
              setVideoForm((prev) => ({ ...prev, mediaUrl: url }));
            } else {
              setGalleryForm((prev) => ({ ...prev, mediaUrl: url }));
            }
          }
        }}
      />
    </AdminShell>
  );
}
