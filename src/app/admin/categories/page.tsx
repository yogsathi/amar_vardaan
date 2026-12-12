'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { Plus, Trash2, Edit } from 'lucide-react';

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
  isActive: boolean;
  showInNav: boolean;
  parent?: { _id: string; name: string } | null;
  seoTitle?: string;
  seoDescription?: string;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    parent: '',
    order: 0,
    isActive: true,
    showInNav: true,
    seoTitle: '',
    seoDescription: '',
  });
  const [error, setError] = useState('');

  const load = async () => {
    const res = await fetch('/api/categories?includeInactive=true');
    const data = await res.json();
    if (data.success) setCategories(data.data.categories || []);
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: '',
      slug: '',
      description: '',
      parent: '',
      order: 0,
      isActive: true,
      showInNav: true,
      seoTitle: '',
      seoDescription: '',
    });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const payload = { ...form, parent: form.parent || null, order: Number(form.order) || 0 };
    const url = editingId ? `/api/categories/${editingId}` : '/api/categories';
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setError(data.error || 'Operation failed');
      return;
    }
    resetForm();
    load();
  };

  const handleEdit = (c: CategoryItem) => {
    setEditingId(c._id);
    setForm({
      name: c.name,
      slug: c.slug,
      description: c.description || '',
      parent: c.parent?._id || '',
      order: c.order || 0,
      isActive: c.isActive,
      showInNav: c.showInNav,
      seoTitle: c.seoTitle || '',
      seoDescription: c.seoDescription || '',
    });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Cannot delete category');
    } else {
      load();
    }
  };

  return (
    <AdminShell>
      <h1 className="font-serif text-2xl font-black text-neutral-950 mb-6">
        Category Management
      </h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 rounded border border-neutral-200 bg-white p-5 space-y-3 h-fit"
        >
          <h2 className="font-serif text-lg font-bold">
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>
          <input
            type="text"
            required
            placeholder="Category Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Slug (auto if blank)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
          />
          <select
            value={form.parent}
            onChange={(e) => setForm({ ...form, parent: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
          >
            <option value="">No Parent (Top-Level)</option>
            {categories
              .filter((c) => !c.parent && c._id !== editingId)
              .map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
          </select>
          <textarea
            rows={2}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-neutral-500">
                Order
              </label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div className="flex flex-col justify-center gap-1 text-xs">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Active
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form.showInNav}
                  onChange={(e) => setForm({ ...form, showInNav: e.target.checked })}
                />
                Show in Nav
              </label>
            </div>
          </div>
          <input
            type="text"
            placeholder="SEO Title"
            value={form.seoTitle}
            onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="SEO Meta Description"
            value={form.seoDescription}
            onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-[#c8102e] py-2 text-sm font-bold text-white hover:bg-[#9e0c24]"
            >
              <Plus className="h-4 w-4" /> {editingId ? 'Update' : 'Create'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded border border-neutral-300 px-3 py-2 text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-8 overflow-x-auto rounded border border-neutral-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-neutral-50 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Parent</th>
                <th className="px-4 py-3">Nav</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {categories.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3 text-xs font-bold">{c.order}</td>
                  <td className="px-4 py-3 font-semibold">{c.name}</td>
                  <td className="px-4 py-3 text-xs text-neutral-500">{c.slug}</td>
                  <td className="px-4 py-3 text-xs text-neutral-500">{c.parent?.name || '—'}</td>
                  <td className="px-4 py-3 text-xs">{c.showInNav ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(c)}
                      className="text-neutral-600 hover:text-[#c8102e]"
                    >
                      <Edit className="inline h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c._id, c.name)}
                      className="text-neutral-500 hover:text-red-700"
                    >
                      <Trash2 className="inline h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
