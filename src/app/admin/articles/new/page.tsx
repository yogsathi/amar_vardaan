import { AdminShell } from '@/components/admin/AdminShell';
import { ArticleEditorForm } from '@/components/admin/ArticleEditorForm';

export default function NewArticlePage() {
  return (
    <AdminShell>
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-black text-neutral-950">Create New Article</h1>
        <p className="text-sm text-neutral-600">
          Draft, schedule, or publish a story with full SEO metadata.
        </p>
      </div>
      <ArticleEditorForm />
    </AdminShell>
  );
}
