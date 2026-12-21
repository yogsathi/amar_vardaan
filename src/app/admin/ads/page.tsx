'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';
import type { AdPlacement } from '@/models/Advertisement';
import {
  Megaphone,
  Trash2,
  Image as ImageIcon,
  UploadCloud,
  Pencil,
  Eye,
  MousePointerClick,
  Check,
  X,
} from 'lucide-react';

interface AdDoc {
  _id: string;
  title: string;
  placement: AdPlacement;
  imageUrl: string;
  targetUrl: string;
  altText: string;
  htmlCode: string;
  heightPx?: number;
  widthPercent?: number;
  isActive: boolean;
  impressions: number;
  clicks: number;
}

const PLACEMENT_OPTIONS: { value: AdPlacement; label: string; sizeHint: string }[] = [
  { value: 'header', label: 'Header (Logo Side)', sizeHint: '728×90 px' },
  { value: 'homepage_banner', label: 'Top Banner (Below #)', sizeHint: '970×220 px' },
  { value: 'left_curtain', label: 'Left Curtain (पर्दा)', sizeHint: '160×600 px' },
  { value: 'right_curtain', label: 'Right Curtain (पर्दा)', sizeHint: '160×600 px' },
  { value: 'left_sidebar', label: 'Left Sidebar', sizeHint: '300×250 px' },
  { value: 'center_feed', label: 'Center Feed', sizeHint: '728×90 px' },
  { value: 'right_sidebar', label: 'Right Sidebar', sizeHint: '300×250 px' },
  { value: 'full_width', label: 'Full Width (L+C+R)', sizeHint: '970×120 px' },
  { value: 'in_article', label: 'In-Article', sizeHint: '728×90 px' },
  { value: 'footer_banner', label: 'Footer Banner', sizeHint: '970×90 px' },
  { value: 'popup', label: 'Popup Modal', sizeHint: '450×500 px' },
];

export default function AdminAdsPage() {
  const [ads, setAds] = useState<AdDoc[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adType, setAdType] = useState<'image' | 'html'>('image');
  const [selectedPlacements, setSelectedPlacements] = useState<AdPlacement[]>(['header']);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: '',
    imageUrl: '',
    targetUrl: '',
    altText: '',
    htmlCode: '',
    heightPx: 0,
    widthPercent: 100,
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

  const togglePlacement = (pl: AdPlacement) => {
    if (editingId) {
      setSelectedPlacements([pl]);
      return;
    }
    setSelectedPlacements((prev) => {
      if (prev.includes(pl)) {
        return prev.length > 1 ? prev.filter((p) => p !== pl) : prev;
      }
      return [...prev, pl];
    });
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('altText', form.title || 'Advertisement');
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success && data.data?.media?.url) {
        setForm((prev) => ({ ...prev, imageUrl: data.data.media.url }));
      }
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setSelectedPlacements(['header']);
    setAdType('image');
    setForm({
      title: '',
      imageUrl: '',
      targetUrl: '',
      altText: '',
      htmlCode: '',
      heightPx: 0,
      widthPercent: 100,
      isActive: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      placement: selectedPlacements[0] || 'header',
      placements: editingId ? undefined : selectedPlacements,
      imageUrl: adType === 'image' ? form.imageUrl : '',
      targetUrl: form.targetUrl,
      altText: form.altText || form.title,
      htmlCode: adType === 'html' ? form.htmlCode : '',
      heightPx: form.heightPx,
      widthPercent: form.widthPercent,
      isActive: form.isActive,
    };

    const res = await fetch(editingId ? `/api/ads/${editingId}` : '/api/ads', {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetForm();
      load();
    }
  };

  const startEdit = (ad: AdDoc) => {
    setEditingId(ad._id);
    setSelectedPlacements([ad.placement]);
    setAdType(ad.htmlCode && !ad.imageUrl ? 'html' : 'image');
    setForm({
      title: ad.title,
      imageUrl: ad.imageUrl || '',
      targetUrl: ad.targetUrl || '',
      altText: ad.altText || '',
      htmlCode: ad.htmlCode || '',
      heightPx: ad.heightPx || 0,
      widthPercent: ad.widthPercent || 100,
      isActive: ad.isActive,
    });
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
    if (editingId === id) resetForm();
    load();
  };

  const activeByPlacement = (pl: AdPlacement) =>
    ads.filter((a) => a.placement === pl && a.isActive);

  const previewCard = (pl: AdPlacement, title: string, subtitle?: string) => {
    const activeList = activeByPlacement(pl);
    const isSelected = selectedPlacements.includes(pl);
    return (
      <button
        type="button"
        onClick={() => togglePlacement(pl)}
        className={`w-full text-left rounded-lg border p-3 transition-all ${
          isSelected
            ? 'border-2 border-[#c8102e] bg-red-50/30 shadow-2xs'
            : 'border-dashed border-neutral-300 bg-neutral-50/60 hover:border-neutral-400'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-neutral-900">{title}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              activeList.length > 0
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-neutral-200 text-neutral-600'
            }`}
          >
            {activeList.length} Active
          </span>
        </div>
        {subtitle && <p className="mt-0.5 text-[11px] text-neutral-500">{subtitle}</p>}
        {activeList[0]?.imageUrl && (
          <div className="mt-2 h-14 overflow-hidden rounded border border-neutral-200 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeList[0].imageUrl}
              alt={activeList[0].title}
              className="h-full w-full object-cover"
            />
          </div>
        )}
      </button>
    );
  };

  return (
    <AdminShell>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-black text-neutral-950">
            Advertisement Management Studio
          </h1>
          <p className="text-xs text-neutral-500">
            Manage ads across Header (Logo side), Left/Right Sidebars, Center Feed, Full-Width Strip, Footer, and Popups.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* LEFT FORM: Add / Edit Ad Banner */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-xl border border-neutral-200 bg-white p-5 space-y-4 shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold">
              <Megaphone className="h-5 w-5 text-[#c8102e]" />
              {editingId ? 'Edit Ad Banner' : 'Add New Ad Banner'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Campaign / Sponsor Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Summer Auto Sale Leaderboard"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-neutral-700">
              विज्ञापन स्थान चुनें (Select 1 or Multiple Locations)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PLACEMENT_OPTIONS.map((opt) => {
                const checked = selectedPlacements.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => togglePlacement(opt.value)}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                      checked
                        ? 'border-[#c8102e] bg-red-50/70 text-[#c8102e]'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-[#c8102e] bg-[#c8102e] text-white'
                          : 'border-neutral-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate">{opt.label}</span>
                      <span className="block text-[10px] font-normal text-neutral-500">
                        {opt.sizeHint}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">Ad Type</label>
            <select
              value={adType}
              onChange={(e) => setAdType(e.target.value as 'image' | 'html')}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            >
              <option value="image">Graphic Image Banner</option>
              <option value="html">HTML / Script Code</option>
            </select>
          </div>

          {adType === 'image' ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase text-neutral-600">
                  Ad Banner Graphic
                </label>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-1 text-[11px] font-bold text-[#c8102e] hover:bg-red-100"
                >
                  <ImageIcon className="h-3 w-3" /> मीडिया से चुनें
                </button>
              </div>

              <div className="rounded-lg border-2 border-dashed border-neutral-300 bg-neutral-50/70 p-4 text-center space-y-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadImage}
                  className="hidden"
                />
                {form.imageUrl ? (
                  <div className="space-y-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.imageUrl}
                      alt="Ad preview"
                      style={{
                        height: form.heightPx > 0 ? `${Math.min(form.heightPx, 160)}px` : undefined,
                        width: `${form.widthPercent}%`,
                      }}
                      className="mx-auto max-h-36 rounded object-contain border border-neutral-200 bg-white"
                    />
                  </div>
                ) : (
                  <UploadCloud className="mx-auto h-7 w-7 text-[#c8102e]" />
                )}
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                    className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-800 hover:border-[#c8102e]"
                  >
                    {uploading ? 'Uploading WebP...' : 'Click to Upload Image'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-[#c8102e]"
                  >
                    Choose from Media
                  </button>
                </div>
              </div>

              <input
                type="text"
                placeholder="Or paste image URL directly..."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-xs"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                HTML / Embed Code
              </label>
              <textarea
                rows={4}
                placeholder="<div>...</div>"
                value={form.htmlCode}
                onChange={(e) => setForm({ ...form, htmlCode: e.target.value })}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 font-mono text-xs"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Destination Click Link
            </label>
            <input
              type="text"
              placeholder="https://sponsor-website.com"
              value={form.targetUrl}
              onChange={(e) => setForm({ ...form, targetUrl: e.target.value })}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          {/* Size Controls */}
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-neutral-800">विज्ञापन का साइज (Size Preview)</span>
              <span className="text-[#c8102e]">
                {form.heightPx > 0 ? `${form.heightPx}px` : 'Auto'} × {form.widthPercent}%
              </span>
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-neutral-600 mb-1">
                <span>Height (ऊँचाई): {form.heightPx > 0 ? `${form.heightPx}px` : 'Auto'}</span>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, heightPx: 0 })}
                  className="text-[#c8102e] hover:underline"
                >
                  Reset Auto
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={650}
                step={10}
                value={form.heightPx}
                onChange={(e) => setForm({ ...form, heightPx: Number(e.target.value) })}
                className="w-full accent-[#c8102e]"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-neutral-600 mb-1">
                <span>Width (चौड़ाई): {form.widthPercent}%</span>
              </div>
              <input
                type="range"
                min={25}
                max={100}
                step={5}
                value={form.widthPercent}
                onChange={(e) => setForm({ ...form, widthPercent: Number(e.target.value) })}
                className="w-full accent-[#c8102e]"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-neutral-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active immediately on selected locations
          </label>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24] transition-colors"
          >
            {editingId ? 'Save Ad Changes' : `Publish Ad to ${selectedPlacements.length} Location(s)`}
          </button>
        </form>

        {/* RIGHT PANEL: Visual Website Placement Map + Active Ad Slots */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-neutral-950">
                  वेबसाइट एड लोकेशन प्रिव्यू (Click to Choose Placement)
                </h2>
                <p className="text-[11px] text-neutral-500">
                  किसी भी हिस्से पर क्लिक करके वहाँ विज्ञापन लगाएँ — Full Width में 2 या 3 विज्ञापन साथ भी दिखते हैं।
                </p>
              </div>
              <span className="rounded bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                चुना गया ({selectedPlacements.length}): {selectedPlacements.join(', ')}
              </span>
            </div>

            <div className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5">
              {previewCard('header', '1. Header Banner (लोगो के पास • 728×90 px)')}
              {previewCard('homepage_banner', '2. Top Leaderboard Banner (# बार के नीचे • 970×220 px)')}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {previewCard('left_curtain', '3A. Left Curtain Ad (बायाँ पर्दा • 160×600 px)')}
                {previewCard('right_curtain', '3B. Right Curtain Ad (दायाँ पर्दा • 160×600 px)')}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {previewCard('left_sidebar', '4. Left Sidebar (300×250)')}
                {previewCard(
                  'center_feed',
                  '5. Center News Feed (728×90)',
                  'मुख्य खबर और न्यूज़ लिस्ट के बीच'
                )}
                {previewCard('right_sidebar', '6. Right Sidebar (300×250)', 'ट्रेंडिंग व पोल के पास')}
              </div>

              {previewCard(
                'full_width',
                '7. Full Page Width Strip — Left + Center + Right Cover (970×120)'
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {previewCard('footer_banner', '8. Footer Banner (970×90)')}
                {previewCard('popup', '9. Sponsored Popup Modal (450×500)')}
              </div>
            </div>
          </div>

          {/* Active Ad Slots List */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-2xs">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-neutral-950">Active Ad Slots</h2>
              <span className="text-xs font-semibold text-neutral-500">
                {ads.length} deployed
              </span>
            </div>

            <div className="divide-y divide-neutral-200">
              {ads.map((ad) => (
                <div
                  key={ad._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {ad.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={ad.imageUrl}
                        alt={ad.title}
                        className="h-12 w-20 shrink-0 rounded border object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded border bg-neutral-100 text-[10px] font-mono text-neutral-500">
                        HTML
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-neutral-950 truncate">{ad.title}</h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="rounded bg-teal-50 px-1.5 py-0.5 font-bold uppercase text-teal-700">
                          {ad.placement}
                        </span>
                        {ad.heightPx ? (
                          <span className="text-neutral-500">
                            {ad.heightPx}px × {ad.widthPercent || 100}%
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1 text-neutral-600" title="Impressions">
                      <Eye className="h-3.5 w-3.5" /> {ad.impressions}
                    </span>
                    <span className="inline-flex items-center gap-1 text-neutral-600" title="Clicks">
                      <MousePointerClick className="h-3.5 w-3.5" /> {ad.clicks}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleStatus(ad)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        ad.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {ad.isActive ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(ad)}
                      title="Edit Ad"
                      className="rounded border border-neutral-200 p-1.5 text-neutral-600 hover:text-blue-600"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(ad._id)}
                      title="Delete Ad"
                      className="rounded border border-neutral-200 p-1.5 text-neutral-600 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {ads.length === 0 && (
                <p className="py-6 text-center text-xs text-neutral-500">
                  No advertisements deployed yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        initialType="image"
        onSelect={(url, alt) =>
          setForm((prev) => ({ ...prev, imageUrl: url, altText: alt || prev.altText }))
        }
      />
    </AdminShell>
  );
}
