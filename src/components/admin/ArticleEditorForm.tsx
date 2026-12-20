'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RichTextEditor } from './RichTextEditor';
import { MediaPickerModal } from './MediaPickerModal';
import { Eye, Save, History, X, Image as ImageIcon } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

interface CategoryOption {
  _id: string;
  name: string;
  parent?: { _id: string } | null;
}

interface AuthorOption {
  _id: string;
  name: string;
  role: string;
}

interface RevisionItem {
  title: string;
  updatedAt: string;
  note: string;
  updatedBy?: { name?: string; email?: string };
}

export interface ArticleFormInitial {
  _id?: string;
  title?: string;
  subtitle?: string;
  slug?: string;
  shortDescription?: string;
  content?: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  featuredImageCaption?: string;
  featuredImageAttribution?: string;
  category?: string;
  subcategory?: string;
  tags?: string[];
  keywords?: string[];
  author?: string;
  status?: 'draft' | 'published' | 'scheduled';
  language?: 'hi' | 'en';
  scheduledAt?: string;
  isFeatured?: boolean;
  isBreaking?: boolean;
  isTrending?: boolean;
  isLatest?: boolean;
  isDeshVidesh?: boolean;
  isEditorsPick?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  ogImage?: string;
  revisions?: RevisionItem[];
}

export function ArticleEditorForm({ initial }: { initial?: ArticleFormInitial }) {
  const router = useRouter();
  const isEdit = Boolean(initial?._id);

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [authors, setAuthors] = useState<AuthorOption[]>([]);

  const [title, setTitle] = useState(initial?.title || '');
  const [subtitle, setSubtitle] = useState(initial?.subtitle || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription || '');
  const [content, setContent] = useState(initial?.content || '');
  const [featuredImage, setFeaturedImage] = useState(initial?.featuredImage || '');
  const [featuredImageAlt, setFeaturedImageAlt] = useState(initial?.featuredImageAlt || '');
  const [featuredImageCaption, setFeaturedImageCaption] = useState(
    initial?.featuredImageCaption || ''
  );
  const [featuredImageAttribution, setFeaturedImageAttribution] = useState(
    initial?.featuredImageAttribution || ''
  );
  const [category, setCategory] = useState(initial?.category || '');
  const [subcategory, setSubcategory] = useState(initial?.subcategory || '');
  const [tagsText, setTagsText] = useState((initial?.tags || []).join(', '));
  const [keywordsText, setKeywordsText] = useState((initial?.keywords || []).join(', '));
  const [author, setAuthor] = useState(initial?.author || '');
  const [status, setStatus] = useState<'draft' | 'published' | 'scheduled'>(
    initial?.status || 'draft'
  );
  const [language, setLanguage] = useState<'hi' | 'en'>(initial?.language || 'hi');
  const [scheduledAt, setScheduledAt] = useState(
    initial?.scheduledAt ? initial.scheduledAt.slice(0, 16) : ''
  );
  const [isFeatured, setIsFeatured] = useState(Boolean(initial?.isFeatured));
  const [isBreaking, setIsBreaking] = useState(Boolean(initial?.isBreaking));
  const [isTrending, setIsTrending] = useState(Boolean(initial?.isTrending));
  const [isLatest, setIsLatest] = useState(Boolean(initial?.isLatest));
  const [isDeshVidesh, setIsDeshVidesh] = useState(Boolean(initial?.isDeshVidesh));
  const [isEditorsPick, setIsEditorsPick] = useState(Boolean(initial?.isEditorsPick));
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription || '');
  const [canonicalUrl, setCanonicalUrl] = useState(initial?.canonicalUrl || '');
  const [ogImage, setOgImage] = useState(initial?.ogImage || '');
  const [revisionNote, setRevisionNote] = useState('');

  const [previewOpen, setPreviewOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [featuredPickerOpen, setFeaturedPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/categories?includeInactive=true').then((r) => r.json()),
      fetch('/api/users?purpose=authors').then((r) => r.json()),
    ]).then(([catRes, userRes]) => {
      if (catRes.success) {
        const list = catRes.data.categories || [];
        setCategories(list);
        if (!category && list.length > 0) setCategory(list[0]._id);
      }
      if (userRes.success) {
        setAuthors(userRes.data.users || []);
      }
    });
  }, [category]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title || file.name);
    const res = await fetch('/api/media', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.success) {
      setFeaturedImage(data.data.media.url);
    } else {
      alert(data.error || 'Upload failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      title,
      subtitle,
      slug,
      shortDescription,
      content,
      featuredImage,
      featuredImageAlt,
      featuredImageCaption,
      featuredImageAttribution,
      category,
      subcategory: subcategory || null,
      tags: tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      keywords: keywordsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      author: author || undefined,
      status,
      language,
      scheduledAt: status === 'scheduled' && scheduledAt ? new Date(scheduledAt).toISOString() : null,
      isFeatured,
      isBreaking,
      isTrending,
      isLatest,
      isDeshVidesh,
      isEditorsPick,
      seoTitle,
      seoDescription,
      canonicalUrl,
      ogImage,
      revisionNote,
    };

    try {
      const url = isEdit ? `/api/articles/${initial!._id}` : '/api/articles';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to save article');
        setSaving(false);
        return;
      }
      router.push('/admin/articles');
      router.refresh();
    } catch {
      setError('Network error while saving article.');
      setSaving(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded border border-neutral-200 bg-white p-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Headline *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-base font-bold focus:border-[#c8102e] focus:outline-none"
                placeholder="Enter compelling news headline"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Subheadline
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
                placeholder="Optional deck or subheadline"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Article Slug (auto if blank)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
                  placeholder="article-url-slug"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Revision Note
                </label>
                <input
                  type="text"
                  value={revisionNote}
                  onChange={(e) => setRevisionNote(e.target.value)}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
                  placeholder="e.g. Updated headline & figures"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Short Description / Summary *
              </label>
              <textarea
                rows={2}
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
                placeholder="Concise summary for article cards and meta description"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Full Article Body *
              </label>
              <RichTextEditor value={content} onChange={setContent} />
            </div>
          </div>

          {/* SEO Settings */}
          <div className="rounded border border-neutral-200 bg-white p-5 space-y-4">
            <h2 className="font-serif text-lg font-bold text-neutral-900">SEO &amp; Social Metadata</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  SEO Title
                </label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Canonical URL
                </label>
                <input
                  type="text"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                  placeholder="https://..."
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                SEO Meta Description
              </label>
              <textarea
                rows={2}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Open Graph Image URL
              </label>
              <input
                type="text"
                value={ogImage}
                onChange={(e) => setOgImage(e.target.value)}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded border border-neutral-200 bg-white p-5 space-y-4">
            <h2 className="font-serif text-lg font-bold text-neutral-900">Publishing</h2>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Language / भाषा
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'hi' | 'en')}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              >
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="en">English</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draft' | 'published' | 'scheduled')}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>

            {status === 'scheduled' && (
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Schedule Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
            )}

            <div className="space-y-2.5 pt-2 border-t border-neutral-100 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-neutral-700">
                  News Placement / श्रेणी चुनें
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsLatest(false);
                    setIsFeatured(false);
                    setIsDeshVidesh(false);
                    setIsTrending(false);
                    setIsBreaking(false);
                    setIsEditorsPick(false);
                  }}
                  className="text-[11px] font-semibold text-neutral-500 hover:text-[#c8102e]"
                >
                  Normal (सामान्य)
                </button>
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isLatest}
                  onChange={(e) => setIsLatest(e.target.checked)}
                />
                <span>ताज़ा खबरें (Taaza Khabrein)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span>बड़ी खबरें (Badi Khabrein / Featured)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isDeshVidesh}
                  onChange={(e) => setIsDeshVidesh(e.target.checked)}
                />
                <span>देश-विदेश (Desh-Videsh)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isTrending}
                  onChange={(e) => setIsTrending(e.target.checked)}
                />
                <span>ट्रेंडिंग (Trending Story)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isBreaking}
                  onChange={(e) => setIsBreaking(e.target.checked)}
                />
                <span className="text-[#c8102e] font-semibold">ब्रेकिंग न्यूज़ (Breaking News)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isEditorsPick}
                  onChange={(e) => setIsEditorsPick(e.target.checked)}
                />
                <span>संपादकीय पसंद (Editor&apos;s Pick)</span>
              </label>
            </div>

            {error && (
              <div className="rounded bg-red-50 p-3 text-xs font-medium text-red-700">{error}</div>
            )}

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : isEdit ? 'Update Article' : 'Save Article'}
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded border border-neutral-300 py-2 text-xs font-bold text-neutral-800 hover:border-neutral-900"
                >
                  <Eye className="h-3.5 w-3.5" /> Preview
                </button>
                {isEdit && initial?.revisions && initial.revisions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistoryOpen(true)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded border border-neutral-300 py-2 text-xs font-bold text-neutral-800 hover:border-neutral-900"
                  >
                    <History className="h-3.5 w-3.5" /> Revisions ({initial.revisions.length})
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="rounded border border-neutral-200 bg-white p-5 space-y-4">
            <h2 className="font-serif text-lg font-bold text-neutral-900">Taxonomy &amp; Author</h2>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Category *
              </label>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              >
                {categories
                  .filter((c) => !c.parent)
                  .map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Subcategory
              </label>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              >
                <option value="">None</option>
                {categories
                  .filter((c) => c.parent?._id === category)
                  .map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Author Attribution
              </label>
              <select
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              >
                <option value="">Current Logged-In User</option>
                {authors.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.name} ({a.role})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                placeholder="india, parliament, policy"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                SEO Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="rounded border border-neutral-200 bg-white p-5 space-y-3">
            <h2 className="font-serif text-lg font-bold text-neutral-900">Featured Image</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFeaturedPickerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#c8102e]"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Select / Upload (WebP)
              </button>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="block w-full text-xs text-neutral-600 pt-1"
              />
            </div>
            <input
              type="text"
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
              placeholder="Or paste image URL"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-xs"
            />
            {featuredImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={featuredImage}
                alt="Preview"
                className="h-36 w-full rounded object-cover border border-neutral-200"
              />
            )}
            <input
              type="text"
              value={featuredImageAlt}
              onChange={(e) => setFeaturedImageAlt(e.target.value)}
              placeholder="Image Alt Text"
              className="w-full rounded border border-neutral-300 px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              value={featuredImageCaption}
              onChange={(e) => setFeaturedImageCaption(e.target.value)}
              placeholder="Caption"
              className="w-full rounded border border-neutral-300 px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              value={featuredImageAttribution}
              onChange={(e) => setFeaturedImageAttribution(e.target.value)}
              placeholder="Attribution / Credit"
              className="w-full rounded border border-neutral-300 px-3 py-1.5 text-xs"
            />
          </div>
        </div>
      </form>

      {/* Live Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded bg-white p-6">
            <div className="flex items-center justify-between border-b pb-3">
              <span className="text-xs font-bold uppercase text-[#c8102e]">Article Preview</span>
              <button type="button" onClick={() => setPreviewOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <h1 className="mt-4 font-serif text-3xl font-black">{title || 'Untitled Article'}</h1>
            {subtitle && <p className="mt-2 text-lg text-neutral-600">{subtitle}</p>}
            {featuredImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={featuredImage} alt={featuredImageAlt} className="mt-4 w-full rounded" />
            )}
            <div
              className="editorial-prose mt-6"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          </div>
        </div>
      )}

      {/* Revision History Modal */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded bg-white p-6">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif text-lg font-bold">Revision History</h3>
              <button type="button" onClick={() => setHistoryOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 divide-y divide-neutral-200">
              {[...(initial?.revisions || [])].reverse().map((rev, idx) => (
                <div key={idx} className="py-3 text-sm">
                  <p className="font-bold text-neutral-900">{rev.title}</p>
                  <p className="text-xs text-neutral-500">
                    {formatDateTime(rev.updatedAt)} &bull; {rev.updatedBy?.name || 'Editor'}
                  </p>
                  {rev.note && <p className="mt-1 text-xs text-neutral-700">{rev.note}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      <MediaPickerModal
        open={featuredPickerOpen}
        initialType="image"
        onClose={() => setFeaturedPickerOpen(false)}
        onSelect={(url, alt) => {
          setFeaturedImage(url);
          if (alt && !featuredImageAlt) setFeaturedImageAlt(alt);
        }}
      />
    </>
  );
}
