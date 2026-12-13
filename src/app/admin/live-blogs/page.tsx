'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';
import { formatDate } from '@/lib/utils';
import { Flame, Plus, Trash2, ExternalLink, Image as ImageIcon, X } from 'lucide-react';

interface LiveBlogRow {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  coverImage: string;
  status: 'live' | 'concluded';
  updates: { _id: string }[];
  category?: { _id: string; name: string };
  updatedAt: string;
}

interface CategoryOpt {
  _id: string;
  name: string;
}

export default function AdminLiveBlogsPage() {
  const [blogs, setBlogs] = useState<LiveBlogRow[]>([]);
  const [categories, setCategories] = useState<CategoryOpt[]>([]);
  const [q, setQ] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    summary: '',
    coverImage: '',
    category: '',
  });

  const [activeBlogId, setActiveBlogId] = useState<string | null>(null);
  const [updateForm, setUpdateForm] = useState({
    updateTitle: '',
    updateContent: '',
    isKeyEvent: false,
  });

  const load = async () => {
    const [bRes, cRes] = await Promise.all([
      fetch(`/api/live-blogs?q=${encodeURIComponent(q)}`).then((r) => r.json()),
      fetch('/api/categories').then((r) => r.json()),
    ]);
    if (bRes.success) setBlogs(bRes.data.blogs || []);
    if (cRes.success) {
      const list = cRes.data.categories || [];
      setCategories(list);
      if (list.length > 0 && !createForm.category) {
        setCreateForm((prev) => ({ ...prev, category: list[0]._id }));
      }
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/live-blogs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(createForm),
    });
    if (res.ok) {
      setCreateOpen(false);
      setCreateForm({ title: '', summary: '', coverImage: '', category: categories[0]?._id || '' });
      load();
    }
  };

  const handlePostUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBlogId) return;
    const res = await fetch('/api/live-blogs', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: activeBlogId,
        action: 'add_update',
        ...updateForm,
      }),
    });
    if (res.ok) {
      setActiveBlogId(null);
      setUpdateForm({ updateTitle: '', updateContent: '', isKeyEvent: false });
      load();
    }
  };

  const toggleStatus = async (b: LiveBlogRow) => {
    await fetch('/api/live-blogs', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: b._id,
        status: b.status === 'live' ? 'concluded' : 'live',
      }),
    });
    load();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete live blog "${title}"?`)) return;
    await fetch(`/api/live-blogs?id=${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-5 mb-6">
        <div>
          <h1 className="flex items-center gap-2 font-serif text-2xl font-black text-neutral-950">
            <Flame className="h-6 w-6 text-[#c8102e]" />
            Live Blogs &amp; Match Feeds
          </h1>
          <p className="text-sm text-neutral-600">
            Publish real-time minute-by-minute text updates for elections, budgets, cricket, and breaking news.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#c8102e] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24]"
        >
          <Plus className="h-4 w-4" /> Start New Live Blog
        </button>
      </div>

      <div className="mb-5 flex items-center justify-between gap-4">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search live blogs by title..."
          className="w-full max-w-md rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm"
        />
        <span className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-bold text-neutral-700">
          Total: {blogs.length}
        </span>
      </div>

      <div className="space-y-4">
        {blogs.map((b) => (
          <div
            key={b._id}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-xs"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    b.coverImage ||
                    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80'
                  }
                  alt={b.title}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => toggleStatus(b)}
                  className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-black uppercase text-white ${
                    b.status === 'live' ? 'bg-[#c8102e]' : 'bg-neutral-700'
                  }`}
                >
                  {b.status === 'live' ? '• LIVE' : 'CONCLUDED'}
                </button>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {b.category?.name && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 font-bold uppercase text-amber-900">
                      {b.category.name}
                    </span>
                  )}
                  <span className="text-neutral-500">{formatDate(b.updatedAt)}</span>
                  <span className="font-bold text-[#c8102e]">
                    &bull; {b.updates?.length || 0} Live Updates Posted
                  </span>
                </div>
                <h2 className="mt-1 font-serif text-lg font-bold text-neutral-950 line-clamp-1">
                  {b.title}
                </h2>
                {b.summary && (
                  <p className="mt-0.5 text-xs text-neutral-600 line-clamp-1">{b.summary}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveBlogId(b._id)}
                className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-neutral-950 hover:bg-amber-400"
              >
                + Post Update
              </button>
              <Link
                href={`/live-blogs/${b.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-neutral-900"
              >
                <ExternalLink className="h-3.5 w-3.5" /> View
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(b._id, b.title)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
        {blogs.length === 0 && (
          <div className="rounded-xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500">
            No live blogs created yet. Click &ldquo;Start New Live Blog&rdquo; to begin.
          </div>
        )}
      </div>

      {/* Create Live Blog Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-serif text-lg font-bold">Start New Live Blog</h2>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                placeholder="Live Blog Title *"
                value={createForm.title}
                onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm font-semibold"
              />
              <select
                value={createForm.category}
                onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                placeholder="Short Summary"
                value={createForm.summary}
                onChange={(e) => setCreateForm({ ...createForm, summary: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center gap-2 rounded bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Select / Upload Cover (WebP)
                </button>
                {createForm.coverImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={createForm.coverImage} alt="Cover" className="h-28 rounded border" />
                )}
              </div>
              <button
                type="submit"
                className="w-full rounded bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24]"
              >
                Create &amp; Go Live
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Post Live Update Modal */}
      {activeBlogId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-serif text-lg font-bold">Post Minute-by-Minute Update</h2>
              <button type="button" onClick={() => setActiveBlogId(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handlePostUpdate} className="mt-4 space-y-3.5">
              <input
                type="text"
                placeholder="Update Headline (optional)"
                value={updateForm.updateTitle}
                onChange={(e) => setUpdateForm({ ...updateForm, updateTitle: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm font-semibold"
              />
              <textarea
                rows={4}
                required
                placeholder="Write live update text *"
                value={updateForm.updateContent}
                onChange={(e) => setUpdateForm({ ...updateForm, updateContent: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-700">
                <input
                  type="checkbox"
                  checked={updateForm.isKeyEvent}
                  onChange={(e) => setUpdateForm({ ...updateForm, isKeyEvent: e.target.checked })}
                />
                Highlight as Key Event
              </label>
              <button
                type="submit"
                className="w-full rounded bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24]"
              >
                Publish Live Update
              </button>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={pickerOpen}
        initialType="image"
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => setCreateForm((prev) => ({ ...prev, coverImage: url }))}
      />
    </AdminShell>
  );
}
