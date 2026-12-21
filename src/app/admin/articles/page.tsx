'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { ShareArticleModal, type ShareableArticle } from '@/components/admin/ShareArticleModal';
import { formatDate } from '@/lib/utils';
import { Plus, Trash2, Edit, ExternalLink, Search, Share2 } from 'lucide-react';

interface ArticleRow {
  _id: string;
  title: string;
  slug: string;
  featuredImage?: string;
  status: 'draft' | 'published' | 'scheduled';
  views: number;
  isFeatured: boolean;
  isBreaking: boolean;
  publishedAt?: string;
  updatedAt: string;
  category?: { name: string };
  author?: { name: string };
}

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [shareArticle, setShareArticle] = useState<ShareableArticle | null>(null);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ scope: 'admin', limit: '40' });
    if (status) params.set('status', status);
    if (q.trim()) params.set('q', q.trim());

    try {
      const res = await fetch(`/api/articles?${params.toString()}`);
      const data = await res.json();
      if (data.success) setArticles(data.data.articles || []);
    } finally {
      setLoading(false);
    }
  }, [status, q]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/articles/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setArticles((prev) => prev.filter((a) => a._id !== id));
    } else {
      const d = await res.json();
      alert(d.error || 'Could not delete article');
    }
  };

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-2xl font-black text-neutral-950">Article Management</h1>
          <p className="text-sm text-neutral-600">Create, edit, schedule, and publish news stories.</p>
        </div>
        <Link
          href="/admin/articles/new"
          className="inline-flex items-center gap-1.5 rounded bg-[#c8102e] px-4 py-2 text-sm font-bold text-white hover:bg-[#9e0c24]"
        >
          <Plus className="h-4 w-4" /> Create Article
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded border border-neutral-200 bg-white p-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search articles by title or tag..."
            className="w-full rounded border border-neutral-300 pl-9 pr-3 py-1.5 text-sm focus:border-[#c8102e] focus:outline-none"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm focus:border-[#c8102e] focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Views</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-neutral-500">
                  Loading articles...
                </td>
              </tr>
            ) : articles.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-neutral-500">
                  No articles found.
                </td>
              </tr>
            ) : (
              articles.map((a) => (
                <tr key={a._id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3 font-medium text-neutral-900 max-w-md">
                    <div className="line-clamp-1">{a.title}</div>
                    <div className="mt-1 flex gap-1.5 text-[10px] font-bold uppercase">
                      {a.isBreaking && (
                        <span className="rounded bg-red-100 px-1.5 py-0.5 text-red-700">
                          Breaking
                        </span>
                      )}
                      {a.isFeatured && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">
                          Featured
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-600">
                    {a.category?.name || '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-600">
                    {a.author?.name || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                        a.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : a.status === 'scheduled'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-neutral-200 text-neutral-700'
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{a.views}</td>
                  <td className="px-4 py-3 text-xs text-neutral-500">
                    {formatDate(a.updatedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      {a.status === 'published' && (
                        <Link
                          href={`/news/${a.slug}`}
                          target="_blank"
                          className="rounded p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                          title="View live"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                      )}
                      <Link
                        href={`/admin/articles/${a._id}`}
                        className="rounded p-1.5 text-neutral-600 hover:bg-neutral-100 hover:text-[#c8102e]"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setShareArticle(a)}
                        className="rounded p-1.5 text-neutral-600 hover:bg-amber-50 hover:text-amber-700"
                        title="Share to Social Media"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(a._id, a.title)}
                        className="rounded p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-700"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <ShareArticleModal
        article={shareArticle}
        onClose={() => setShareArticle(null)}
      />
    </AdminShell>
  );
}
