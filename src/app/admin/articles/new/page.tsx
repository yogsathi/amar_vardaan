import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ArticleEditorForm } from '@/components/admin/ArticleEditorForm';

export default function NewArticlePage() {
  return (
    <AdminShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-black text-neutral-950">Create New Article</h1>
          <p className="text-sm text-neutral-600">
            Draft, schedule, or publish a story with full SEO metadata.
          </p>
        </div>
        <Link
          href="/admin/articles"
          className="inline-flex items-center gap-1.5 rounded border border-neutral-300 bg-white px-3.5 py-2 text-xs font-bold text-neutral-800 hover:border-[#c8102e] hover:text-[#c8102e]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Articles
        </Link>
      </div>
      <ArticleEditorForm />
    </AdminShell>
  );
}
