'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { Newspaper, Plus, Trash2, ExternalLink, Calendar, FileText, X } from 'lucide-react';

interface EditionRow {
  _id: string;
  title: string;
  edition: string;
  issueDate: string;
  pdfUrl: string;
  pageCount: number;
  sizeBytes: number;
  isActive: boolean;
  views: number;
  downloads: number;
}

export default function AdminEPaperPage() {
  const [editions, setEditions] = useState<EditionRow[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    edition: 'Lucknow Main Edition',
    issueDate: new Date().toISOString().slice(0, 10),
    pageCount: 4,
  });
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    const params = new URLSearchParams({ scope: 'admin' });
    if (q.trim()) params.set('q', q.trim());
    if (statusFilter) params.set('status', statusFilter);
    const res = await fetch(`/api/epaper?${params.toString()}`);
    const data = await res.json();
    if (data.success) setEditions(data.data.editions || []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, statusFilter]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayUploaded = editions.some((e) => e.issueDate === todayStr && e.isActive);
  const activeCount = editions.filter((e) => e.isActive).length;

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) {
      setError('Please select a PDF file.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', pdfFile);
      fd.append('title', form.title);
      fd.append('edition', form.edition);
      fd.append('issueDate', form.issueDate);
      fd.append('pageCount', String(form.pageCount));

      const res = await fetch('/api/epaper', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Upload failed');
        setUploading(false);
        return;
      }
      setModalOpen(false);
      setPdfFile(null);
      setForm({
        title: '',
        edition: 'Lucknow Main Edition',
        issueDate: todayStr,
        pageCount: 4,
      });
      load();
    } finally {
      setUploading(false);
    }
  };

  const toggleActive = async (item: EditionRow) => {
    await fetch('/api/epaper', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item._id, isActive: !item.isActive }),
    });
    load();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete ePaper "${title}"?`)) return;
    await fetch(`/api/epaper?id=${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="flex items-center gap-2 font-serif text-2xl font-black text-neutral-950">
            <Newspaper className="h-6 w-6 text-[#c8102e]" />
            e-Paper &amp; Daily Newspaper PDF CMS
          </h1>
          <p className="text-sm text-neutral-600">
            Upload, manage, activate, or archive daily newspaper PDF editions by date.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded bg-[#c8102e] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24]"
        >
          <Plus className="h-4 w-4" /> Upload Newspaper (PDF)
        </button>
      </div>

      {/* KPI Cards (matching Screenshot 1) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="rounded-xl border border-neutral-200 bg-white p-4">
          <span className="text-xs font-bold uppercase text-neutral-500">Total Editions</span>
          <p className="mt-1 text-2xl font-black text-neutral-950">{editions.length}</p>
          <p className="text-[11px] text-neutral-400">All dates &amp; editions</p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4">
          <span className="text-xs font-bold uppercase text-neutral-500">Active Editions</span>
          <p className="mt-1 text-2xl font-black text-emerald-700">{activeCount}</p>
          <p className="text-[11px] text-neutral-400">Visible to readers</p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4">
          <span className="text-xs font-bold uppercase text-neutral-500">Today&apos;s Edition</span>
          <p
            className={`mt-1 text-sm font-bold ${
              todayUploaded ? 'text-emerald-700' : 'text-amber-600'
            }`}
          >
            {todayUploaded ? 'Uploaded & Live' : 'Pending Upload Today'}
          </p>
          <p className="text-[11px] text-neutral-400 mt-1">{todayStr}</p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-4">
          <span className="text-xs font-bold uppercase text-neutral-500">Public e-Paper Portal</span>
          <Link
            href="/epaper"
            target="_blank"
            className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-[#c8102e] hover:underline"
          >
            View Live e-Paper <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <p className="text-[11px] text-neutral-400 mt-1">Print View &amp; Digital View</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title, edition, or date..."
          className="flex-1 min-w-[200px] rounded border border-neutral-300 px-3 py-1.5 text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Editions Table */}
      <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Title &amp; Edition</th>
              <th className="px-4 py-3">Pages &amp; Size</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Views / Downloads</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {editions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                  No newspaper PDF editions uploaded yet.
                </td>
              </tr>
            ) : (
              editions.map((ed) => (
                <tr key={ed._id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3 whitespace-nowrap font-semibold text-neutral-800">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#c8102e]" />
                      {ed.issueDate}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-neutral-900">{ed.title}</p>
                    <p className="text-xs text-neutral-500">{ed.edition}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-600">
                    <span className="font-bold">{ed.pageCount} Pages</span>
                    <span className="block text-neutral-400">
                      {(ed.sizeBytes / (1024 * 1024)).toFixed(2)} MB
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(ed)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        ed.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {ed.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-600">
                    <div>{ed.views} Views</div>
                    <div>{ed.downloads} Downloads</div>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <a
                      href={`/api/epaper/file/${ed._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block rounded p-1.5 text-neutral-600 hover:bg-neutral-100 hover:text-[#c8102e]"
                      title="Open PDF"
                    >
                      <FileText className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(ed._id, ed.title)}
                      className="rounded p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-700"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Upload PDF Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-serif text-lg font-bold">Upload Newspaper PDF Edition</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleUpload} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Edition Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Amar Vardan - 12 Dec 2026"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                    Issue Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.issueDate}
                    onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                    className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                    Total Pages
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.pageCount}
                    onChange={(e) => setForm({ ...form, pageCount: Number(e.target.value) || 1 })}
                    className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  City / Edition Name
                </label>
                <input
                  type="text"
                  value={form.edition}
                  onChange={(e) => setForm({ ...form, edition: e.target.value })}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  Newspaper PDF File (max 50MB) *
                </label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  required
                  onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-neutral-700"
                />
              </div>
              {error && <p className="text-xs text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={uploading}
                className="w-full rounded bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24] disabled:opacity-60"
              >
                {uploading ? 'Uploading PDF...' : 'Upload & Publish Edition'}
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
