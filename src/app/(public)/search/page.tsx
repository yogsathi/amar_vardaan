'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArticleCard, type ArticleCardData } from '@/components/public/ArticleCard';
import { Search } from 'lucide-react';

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [from, setFrom] = useState(searchParams.get('from') || '');
  const [to, setTo] = useState(searchParams.get('to') || '');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  const [categories, setCategories] = useState<{ _id: string; name: string; slug: string }[]>([]);
  const [articles, setArticles] = useState<ArticleCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setCategories(d.data.categories || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const runSearch = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set('q', q.trim());
        if (category) params.set('category', category);
        if (from) params.set('from', from);
        if (to) params.set('to', to);
        params.set('page', String(page));

        const res = await fetch(`/api/search?${params.toString()}`);
        const data = await res.json();
        if (data.success) {
          setArticles(data.data.articles || []);
          setTotal(data.data.pagination?.total || 0);
          setPages(data.data.pagination?.pages || 1);
        }
      } catch {
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };
    runSearch();
  }, [q, category, from, to, page]);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (category) params.set('category', category);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    router.replace(`/search?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="border-b-2 border-[#c8102e] pb-4">
        <h1 className="font-serif text-3xl font-black uppercase text-neutral-950">
          Search Archive
        </h1>
        <form
          onSubmit={handleFilterSubmit}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Keyword, headline, tag..."
            className="lg:col-span-2 rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
            aria-label="From date"
            className="rounded border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded bg-[#c8102e] px-4 py-2 text-sm font-bold text-white hover:bg-[#9e0c24]"
          >
            <Search className="h-4 w-4" /> Filter Results
          </button>
        </form>
      </div>

      <p className="mt-4 text-sm text-neutral-600">
        {loading ? 'Searching...' : `Found ${total} matching article(s)`}
      </p>

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded border border-neutral-200 bg-neutral-100" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="mt-8 rounded border border-neutral-200 bg-neutral-50 p-10 text-center text-sm text-neutral-600">
          No articles matched your search criteria. Try broadening your keywords or filters.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((art) => (
            <ArticleCard key={art._id} article={art} variant="grid" />
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded border border-neutral-300 px-4 py-2 text-sm font-semibold disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-neutral-600">
            Page {page} of {pages}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded border border-neutral-300 px-4 py-2 text-sm font-semibold disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 text-sm">Loading search...</div>}>
      <SearchContent />
    </Suspense>
  );
}
