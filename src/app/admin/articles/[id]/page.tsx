'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ArticleEditorForm, type ArticleFormInitial } from '@/components/admin/ArticleEditorForm';

export default function EditArticlePage() {
  const params = useParams<{ id: string }>();
  const [article, setArticle] = useState<ArticleFormInitial | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/articles/${params.id}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data.article) {
          const a = res.data.article;
          setArticle({
            ...a,
            category: a.category?._id || a.category || '',
            subcategory: a.subcategory?._id || a.subcategory || '',
            author: a.author?._id || a.author || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <AdminShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl font-black text-neutral-950">Edit Article</h1>
        <Link
          href="/admin/articles"
          className="inline-flex items-center gap-1.5 rounded border border-neutral-300 bg-white px-3.5 py-2 text-xs font-bold text-neutral-800 hover:border-[#c8102e] hover:text-[#c8102e]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Articles
        </Link>
      </div>
      {loading ? (
        <div className="rounded border bg-white p-8 text-sm text-neutral-500">Loading editor...</div>
      ) : article ? (
        <ArticleEditorForm initial={article} />
      ) : (
        <div className="rounded border bg-white p-8 text-sm text-red-600">Article not found.</div>
      )}
    </AdminShell>
  );
}
