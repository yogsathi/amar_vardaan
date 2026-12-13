'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';
import { Megaphone, Trash2, Image as ImageIcon } from 'lucide-react';

interface AdDoc {
  _id: string;
  title: string;
  placement: 'header' | 'sidebar' | 'in_article' | 'homepage_banner';
  imageUrl: string;
  targetUrl: string;
  isActive: boolean;
  impressions: number;
  clicks: number;
}

export default function AdminAdsPage() {
  const [ads, setAds] = useState<AdDoc[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    placement: 'sidebar' as AdDoc['placement'],
    imageUrl: '',
    targetUrl: '',
    altText: '',
    htmlCode: '',
    isActive: true,
  });

  const load = async () => {
    const res = await fetch('/api/ads?scope=admin');
    const data = await res.json();
    if (data.success) setAds(data.data.ads || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/ads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({
        title: '',
        placement: 'sidebar',
        imageUrl: '',
        targetUrl: '',
        altText: '',
        htmlCode: '',
        isActive: true,
      });
      load();
    }
  };

  const toggleStatus = async (ad: AdDoc) => {
    await fetch(`/api/ads/${ad._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...ad, isActive: !ad.isActive }),
    });
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this advertisement?')) return;
    await fetch(`/api/ads/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <AdminShell>
      <h1 className="font-serif text-2xl font-black text-neutral-950 mb-6">
        Advertisement Management
      </h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 rounded border border-neutral-200 bg-white p-5 space-y-3 h-fit"
        >
          <h2 className="flex items-center gap-2 font-serif text-lg font-bold">
            <Megaphone className="h-5 w-5 text-[#c8102e]" /> New Ad Campaign
          </h2>
          <input
            type="text"
            required
            placeholder="Campaign Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
          />
          <select
            value={form.placement}
            onChange={(e) => setForm({ ...form, placement: e.target.value as AdDoc['placement'] })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
          >
            <option value="header">Header Banner</option>
            <option value="sidebar">Sidebar Slot</option>
            <option value="in_article">In-Article Slot</option>
            <option value="homepage_banner">Homepage Banner</option>
          </select>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded border border-neutral-900 bg-neutral-900 py-2 text-xs font-bold uppercase text-white hover:bg-[#c8102e] hover:border-[#c8102e]"
            >
              <ImageIcon className="h-4 w-4" />
              Select / Upload Banner (Compressed WebP)
            </button>
            {form.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.imageUrl}
                alt="Ad preview"
                className="h-28 w-full rounded border border-neutral-200 object-contain bg-neutral-50"
              />
            )}
            <input
              type="text"
              placeholder="Selected Banner URL (or paste external)"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="w-full rounded border border-neutral-300 px-3 py-1.5 text-xs"
            />
          </div>
          <input
            type="text"
            placeholder="Destination URL (https://...)"
            value={form.targetUrl}
            onChange={(e) => setForm({ ...form, targetUrl: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Or Custom HTML Ad Code"
            value={form.htmlCode}
            onChange={(e) => setForm({ ...form, htmlCode: e.target.value })}
            className="w-full rounded border border-neutral-300 px-3 py-2 text-xs font-mono"
          />
          <button
            type="submit"
            className="w-full rounded bg-[#c8102e] py-2 text-sm font-bold text-white hover:bg-[#9e0c24]"
          >
            Create Campaign
          </button>
        </form>

        <div className="lg:col-span-8 overflow-x-auto rounded border border-neutral-200 bg-white h-fit">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-neutral-50 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Placement</th>
                <th className="px-4 py-3">Impressions</th>
                <th className="px-4 py-3">Clicks</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ads.map((ad) => (
                <tr key={ad._id}>
                  <td className="px-4 py-3 font-semibold">{ad.title}</td>
                  <td className="px-4 py-3 text-xs uppercase text-neutral-600">{ad.placement}</td>
                  <td className="px-4 py-3 text-xs">{ad.impressions}</td>
                  <td className="px-4 py-3 text-xs">{ad.clicks}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleStatus(ad)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        ad.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-neutral-200 text-neutral-700'
                      }`}
                    >
                      {ad.isActive ? 'Active' : 'Paused'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(ad._id)}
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
      <MediaPickerModal
        open={pickerOpen}
        initialType="image"
        onClose={() => setPickerOpen(false)}
        onSelect={(url, alt) =>
          setForm((prev) => ({ ...prev, imageUrl: url, altText: alt || prev.altText }))
        }
      />
    </AdminShell>
  );
}
