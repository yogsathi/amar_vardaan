'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';
import { DEFAULT_CMS_PAGES, type CmsPageEntry, type CmsPageKey } from '@/lib/cmsPages';
import { Save, ArrowUp, ArrowDown, RotateCcw, Upload, Image as ImageIcon } from 'lucide-react';

interface HomepageSection {
  id: string;
  title: string;
  type: string;
  categorySlug: string;
  limit: number;
  enabled: boolean;
  order: number;
}

interface HomepageBlockConfig {
  enabled: boolean;
  title: string;
  source: 'featured' | 'latest' | 'trending' | 'breaking' | 'desh_videsh' | 'category';
  categorySlug: string;
  limit: number;
}

interface HomepageBlocksState {
  showTopAd: boolean;
  showBigBreaking: boolean;
  bigBreakingHeading: string;
  bigBreakingBadge: string;
  topLeft: HomepageBlockConfig;
  topRight: HomepageBlockConfig;
  bottomLeft: HomepageBlockConfig;
  bottomRight: HomepageBlockConfig;
}

interface SettingsState {
  siteName: string;
  tagline: string;
  logoUrl: string;
  contact: { email: string; phone: string; address: string; mapEmbedUrl: string };
  socialLinks: { facebook: string; instagram: string; linkedin: string; x: string; youtube: string };
  headerSettings: {
    showBreakingTicker: boolean;
    showSearch: boolean;
    showNewsletterBtn: boolean;
    customAnnouncement: string;
    liveStreamUrl: string;
    liveStreamTitle: string;
  };
  audioBriefing: {
    enabled: boolean;
    title: string;
    audioUrl: string;
  };
  homepagePoll: {
    enabled: boolean;
    question: string;
    options: { label: string; votes: number }[];
  };
  footerSettings: { aboutText: string; copyrightText: string };
  newsletterSettings: { enabled: boolean; heading: string; description: string };
  analytics: { gaMeasurementId: string; gscVerificationCode: string };
  seoDefaults: { defaultTitle: string; defaultDescription: string; robotsTxt: string };
  homepageSections: HomepageSection[];
  homepageBlocks?: HomepageBlocksState;
  cmsPages?: CmsPageEntry[];
}

const DEFAULT_HOMEPAGE_BLOCKS: HomepageBlocksState = {
  showTopAd: true,
  showBigBreaking: true,
  bigBreakingHeading: 'अहम खबरें',
  bigBreakingBadge: 'BIG BREAKING',
  topLeft: { enabled: true, title: 'बड़ी खबरें', source: 'featured', categorySlug: '', limit: 5 },
  topRight: { enabled: true, title: 'ताज़ा खबरें', source: 'latest', categorySlug: '', limit: 5 },
  bottomLeft: { enabled: true, title: 'देश-विदेश', source: 'desh_videsh', categorySlug: 'national', limit: 5 },
  bottomRight: { enabled: true, title: 'ट्रेंडिंग / ब्रेकिंग', source: 'trending', categorySlug: '', limit: 5 },
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingsState | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoPickerOpen, setLogoPickerOpen] = useState(false);
  const [activeCmsKey, setActiveCmsKey] = useState<CmsPageKey>('about');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setSettings(d.data.settings);
      });
  }, []);

  const moveSection = (idx: number, dir: -1 | 1) => {
    if (!settings) return;
    const list = [...settings.homepageSections].sort((a, b) => a.order - b.order);
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    const reordered = list.map((s, i) => ({ ...s, order: i + 1 }));
    setSettings({ ...settings, homepageSections: reordered });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setMsg('');
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    setSaving(false);
    setMsg(data.success ? 'Settings saved successfully!' : data.error || 'Save failed');
  };

  if (!settings) {
    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    setLogoUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', 'Website Logo');
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success && data.data?.media?.url) {
        setSettings((prev) => (prev ? { ...prev, logoUrl: data.data.media.url } : prev));
      }
    } finally {
      setLogoUploading(false);
    }
  };

  return (
      <AdminShell>
        <div className="p-8 text-sm text-neutral-500">Loading settings...</div>
      </AdminShell>
    );
  }

  const cmsPagesList: CmsPageEntry[] = DEFAULT_CMS_PAGES.map((def) => {
    const existing = settings.cmsPages?.find((p) => p.key === def.key);
    return existing
      ? {
          ...def,
          ...existing,
          hi: { ...def.hi, ...(existing.hi || {}) },
          en: { ...def.en, ...(existing.en || {}) },
        }
      : def;
  });

  const activeCmsPage =
    cmsPagesList.find((p) => p.key === activeCmsKey) || cmsPagesList[0];

  const updateCmsPage = (
    key: CmsPageKey,
    locale: 'hi' | 'en',
    field: 'title' | 'subtitle' | 'content',
    value: string
  ) => {
    const updated = cmsPagesList.map((p) =>
      p.key === key ? { ...p, [locale]: { ...p[locale], [field]: value } } : p
    );
    setSettings({ ...settings, cmsPages: updated });
  };

  const toggleCmsEnabled = (key: CmsPageKey, enabled: boolean) => {
    const updated = cmsPagesList.map((p) => (p.key === key ? { ...p, enabled } : p));
    setSettings({ ...settings, cmsPages: updated });
  };

  const resetCmsPage = (key: CmsPageKey) => {
    const def = DEFAULT_CMS_PAGES.find((p) => p.key === key);
    if (!def) return;
    const updated = cmsPagesList.map((p) => (p.key === key ? def : p));
    setSettings({ ...settings, cmsPages: updated });
  };

  const sortedSections = [...settings.homepageSections].sort((a, b) => a.order - b.order);
  const blocks: HomepageBlocksState = {
    ...DEFAULT_HOMEPAGE_BLOCKS,
    ...(settings.homepageBlocks || {}),
    topLeft: { ...DEFAULT_HOMEPAGE_BLOCKS.topLeft, ...(settings.homepageBlocks?.topLeft || {}) },
    topRight: { ...DEFAULT_HOMEPAGE_BLOCKS.topRight, ...(settings.homepageBlocks?.topRight || {}) },
    bottomLeft: { ...DEFAULT_HOMEPAGE_BLOCKS.bottomLeft, ...(settings.homepageBlocks?.bottomLeft || {}) },
    bottomRight: { ...DEFAULT_HOMEPAGE_BLOCKS.bottomRight, ...(settings.homepageBlocks?.bottomRight || {}) },
  };

  const updateBlock = (
    key: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight',
    patch: Partial<HomepageBlockConfig>
  ) => {
    setSettings({
      ...settings,
      homepageBlocks: {
        ...blocks,
        [key]: { ...blocks[key], ...patch },
      },
    });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    setLogoUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', 'Website Logo');
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success && data.data?.media?.url) {
        setSettings((prev) => (prev ? { ...prev, logoUrl: data.data.media.url } : prev));
      }
    } finally {
      setLogoUploading(false);
    }
  };

  return (
    <AdminShell>
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-black text-neutral-950">
              Website Settings &amp; Homepage Builder
            </h1>
            <p className="text-sm text-neutral-600">
              Control branding, contact details, analytics, and homepage section order.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded bg-[#c8102e] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24]"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save All Settings'}
          </button>
        </div>

        {msg && (
          <div className="rounded border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
            {msg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* General & Contact */}
          <div className="rounded border border-neutral-200 bg-white p-5 space-y-3">
            <h2 className="font-serif text-lg font-bold">Brand &amp; Contact Information</h2>
            <input
              type="text"
              value={settings.siteName}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
              placeholder="Site Name"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              placeholder="Tagline"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              type="email"
              value={settings.contact.email}
              onChange={(e) =>
                setSettings({ ...settings, contact: { ...settings.contact, email: e.target.value } })
              }
              placeholder="Official Email"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={settings.contact.phone}
              onChange={(e) =>
                setSettings({ ...settings, contact: { ...settings.contact, phone: e.target.value } })
              }
              placeholder="Official Phone"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={settings.contact.address}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, address: e.target.value },
                })
              }
              placeholder="Office Address"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />

            {/* Website Logo Upload / Picker */}
            <div className="rounded border border-neutral-200 bg-neutral-50 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase text-neutral-700">
                  Website Logo (वेबसाइट लोगो)
                </label>
                {settings.logoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={settings.logoUrl}
                    alt="Current Logo"
                    className="h-8 w-auto object-contain rounded bg-white px-2 py-0.5 border"
                  />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#c8102e]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{logoUploading ? 'Uploading...' : 'Upload Logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                    disabled={logoUploading}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setLogoPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-800 hover:border-[#c8102e]"
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Choose from Media
                </button>
              </div>
              <input
                type="text"
                value={settings.logoUrl || ''}
                onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                placeholder="/images/amar-vardan-logo.png"
                className="w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs"
              />
            </div>

            {/* Social Media Links */}
            <div className="rounded border border-neutral-200 bg-neutral-50 p-3 space-y-2">
              <label className="block text-xs font-bold uppercase text-neutral-700">
                Social Media Links (सोशल मीडिया लिंक)
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="url"
                  value={settings.socialLinks?.youtube || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: { ...(settings.socialLinks || {}), youtube: e.target.value },
                    })
                  }
                  placeholder="YouTube URL (https://youtube.com/...)"
                  className="w-full rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="url"
                  value={settings.socialLinks?.facebook || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: { ...(settings.socialLinks || {}), facebook: e.target.value },
                    })
                  }
                  placeholder="Facebook URL (https://facebook.com/...)"
                  className="w-full rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="url"
                  value={settings.socialLinks?.x || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: { ...(settings.socialLinks || {}), x: e.target.value },
                    })
                  }
                  placeholder="X / Twitter URL (https://x.com/...)"
                  className="w-full rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="url"
                  value={settings.socialLinks?.instagram || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: { ...(settings.socialLinks || {}), instagram: e.target.value },
                    })
                  }
                  placeholder="Instagram URL (https://instagram.com/...)"
                  className="w-full rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="url"
                  value={settings.socialLinks?.linkedin || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: { ...(settings.socialLinks || {}), linkedin: e.target.value },
                    })
                  }
                  placeholder="LinkedIn URL (https://linkedin.com/...)"
                  className="w-full rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs sm:col-span-2"
                />
              </div>
            </div>
          </div>

          {/* Header, Analytics & SEO */}
          <div className="rounded border border-neutral-200 bg-white p-5 space-y-3">
            <h2 className="font-serif text-lg font-bold">Header, SEO &amp; Analytics</h2>
            <div className="flex flex-wrap gap-4 text-xs font-semibold">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={settings.headerSettings.showBreakingTicker}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      headerSettings: {
                        ...settings.headerSettings,
                        showBreakingTicker: e.target.checked,
                      },
                    })
                  }
                />
                Show Breaking Ticker
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={settings.headerSettings.showSearch}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      headerSettings: {
                        ...settings.headerSettings,
                        showSearch: e.target.checked,
                      },
                    })
                  }
                />
                Show Search
              </label>
            </div>
            <input
              type="text"
              value={settings.headerSettings.customAnnouncement}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  headerSettings: {
                    ...settings.headerSettings,
                    customAnnouncement: e.target.value,
                  },
                })
              }
              placeholder="Optional Top Announcement Strip"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={settings.headerSettings.liveStreamTitle || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  headerSettings: {
                    ...settings.headerSettings,
                    liveStreamTitle: e.target.value,
                  },
                })
              }
              placeholder="Live TV Stream Title"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={settings.headerSettings.liveStreamUrl || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  headerSettings: {
                    ...settings.headerSettings,
                    liveStreamUrl: e.target.value,
                  },
                })
              }
              placeholder="Live TV Embed URL (YouTube / Vimeo / Stream)"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={settings.analytics.gaMeasurementId}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  analytics: { ...settings.analytics, gaMeasurementId: e.target.value },
                })
              }
              placeholder="GA4 Measurement ID (G-XXXXXXXXXX)"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              value={settings.seoDefaults.robotsTxt}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  seoDefaults: { ...settings.seoDefaults, robotsTxt: e.target.value },
                })
              }
              placeholder="robots.txt content"
              className="w-full rounded border border-neutral-300 px-3 py-2 font-mono text-xs"
            />
          </div>
        </div>

        {/* Audio Briefing & Homepage Poll / Quiz Controls */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded border border-neutral-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold">Top News Audio Briefing</h2>
              <label className="flex items-center gap-1.5 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={settings.audioBriefing?.enabled ?? true}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      audioBriefing: {
                        ...(settings.audioBriefing || { title: '', audioUrl: '' }),
                        enabled: e.target.checked,
                      },
                    })
                  }
                />
                Enabled
              </label>
            </div>
            <input
              type="text"
              value={settings.audioBriefing?.title || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  audioBriefing: {
                    ...(settings.audioBriefing || { enabled: true, audioUrl: '' }),
                    title: e.target.value,
                  },
                })
              }
              placeholder="Audio Briefing Title"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={settings.audioBriefing?.audioUrl || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  audioBriefing: {
                    ...(settings.audioBriefing || { enabled: true, title: '' }),
                    audioUrl: e.target.value,
                  },
                })
              }
              placeholder="Audio MP3 URL (leave blank for auto voice briefing)"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="rounded border border-neutral-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold">Homepage Poll / Quiz</h2>
              <label className="flex items-center gap-1.5 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={settings.homepagePoll?.enabled ?? true}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      homepagePoll: {
                        ...(settings.homepagePoll || { question: '', options: [] }),
                        enabled: e.target.checked,
                      },
                    })
                  }
                />
                Enabled
              </label>
            </div>
            <input
              type="text"
              value={settings.homepagePoll?.question || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  homepagePoll: {
                    ...(settings.homepagePoll || { enabled: true, options: [] }),
                    question: e.target.value,
                  },
                })
              }
              placeholder="Poll Question"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              {(settings.homepagePoll?.options || [
                { label: 'Yes', votes: 0 },
                { label: 'No', votes: 0 },
              ]).map((opt, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={opt.label}
                  onChange={(e) => {
                    const nextOpts = [...(settings.homepagePoll?.options || [])];
                    nextOpts[idx] = { ...nextOpts[idx], label: e.target.value };
                    setSettings({
                      ...settings,
                      homepagePoll: {
                        ...(settings.homepagePoll || { enabled: true, question: '' }),
                        options: nextOpts,
                      },
                    });
                  }}
                  placeholder={`Option ${idx + 1}`}
                  className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
                />
              ))}
            </div>
          </div>
        </div>

        {/* 4-Block Wireframe & Big Breaking Manager */}
        <div className="rounded border border-neutral-200 bg-white p-5 space-y-5">
          <div>
            <h2 className="font-serif text-lg font-bold">
              Homepage Breaking Ticker &amp; 4-Block Grid (अहम खबरें व 4 ब्लॉक)
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Control the top Advertisement, Big Breaking Ticker, and the 4 editorial blocks (Top-Left, Top-Right, Bottom-Left, Bottom-Right).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 rounded border border-neutral-200 bg-neutral-50 p-4">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={blocks.showTopAd}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    homepageBlocks: { ...blocks, showTopAd: e.target.checked },
                  })
                }
              />
              Show Top Advertisement Banner
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={blocks.showBigBreaking}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    homepageBlocks: { ...blocks, showBigBreaking: e.target.checked },
                  })
                }
              />
              Show &ldquo;अहम खबरें / Big Breaking&rdquo; Ticker
            </label>
            <div>
              <label className="block text-xs font-bold text-neutral-600 mb-1">
                Big Breaking Center Heading
              </label>
              <input
                type="text"
                value={blocks.bigBreakingHeading}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    homepageBlocks: { ...blocks, bigBreakingHeading: e.target.value },
                  })
                }
                className="w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600 mb-1">
                Ticker Badge Label
              </label>
              <input
                type="text"
                value={blocks.bigBreakingBadge}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    homepageBlocks: { ...blocks, bigBreakingBadge: e.target.value },
                  })
                }
                className="w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(
              [
                { key: 'topLeft', label: 'Top-Left Block (ऊपर बायाँ)' },
                { key: 'topRight', label: 'Top-Right Block (ऊपर दायाँ)' },
                { key: 'bottomLeft', label: 'Bottom-Left Block (नीचे बायाँ)' },
                { key: 'bottomRight', label: 'Bottom-Right Block (नीचे दायाँ)' },
              ] as const
            ).map(({ key, label }) => {
              const blk = blocks[key];
              const cmsPagesList: CmsPageEntry[] = DEFAULT_CMS_PAGES.map((def) => {
    const existing = settings.cmsPages?.find((p) => p.key === def.key);
    return existing
      ? {
          ...def,
          ...existing,
          hi: { ...def.hi, ...(existing.hi || {}) },
          en: { ...def.en, ...(existing.en || {}) },
        }
      : def;
  });

  const activeCmsPage =
    cmsPagesList.find((p) => p.key === activeCmsKey) || cmsPagesList[0];

  const updateCmsPage = (
    key: CmsPageKey,
    locale: 'hi' | 'en',
    field: 'title' | 'subtitle' | 'content',
    value: string
  ) => {
    const updated = cmsPagesList.map((p) =>
      p.key === key ? { ...p, [locale]: { ...p[locale], [field]: value } } : p
    );
    setSettings({ ...settings, cmsPages: updated });
  };

  const toggleCmsEnabled = (key: CmsPageKey, enabled: boolean) => {
    const updated = cmsPagesList.map((p) => (p.key === key ? { ...p, enabled } : p));
    setSettings({ ...settings, cmsPages: updated });
  };

  const resetCmsPage = (key: CmsPageKey) => {
    const def = DEFAULT_CMS_PAGES.find((p) => p.key === key);
    if (!def) return;
    const updated = cmsPagesList.map((p) => (p.key === key ? def : p));
    setSettings({ ...settings, cmsPages: updated });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    setLogoUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', 'Website Logo');
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success && data.data?.media?.url) {
        setSettings((prev) => (prev ? { ...prev, logoUrl: data.data.media.url } : prev));
      }
    } finally {
      setLogoUploading(false);
    }
  };

  return (
                <div key={key} className="rounded border border-neutral-200 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#c8102e]">
                      {label}
                    </span>
                    <label className="flex items-center gap-1.5 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={blk.enabled}
                        onChange={(e) => updateBlock(key, { enabled: e.target.checked })}
                      />
                      Enabled
                    </label>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-500 mb-1">
                        Block Heading
                      </label>
                      <input
                        type="text"
                        value={blk.title}
                        onChange={(e) => updateBlock(key, { title: e.target.value })}
                        className="w-full rounded border border-neutral-300 px-2.5 py-1.5 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-500 mb-1">
                        News Source
                      </label>
                      <select
                        value={blk.source}
                        onChange={(e) =>
                          updateBlock(key, {
                            source: e.target.value as HomepageBlockConfig['source'],
                          })
                        }
                        className="w-full rounded border border-neutral-300 px-2.5 py-1.5 text-sm"
                      >
                        <option value="featured">Featured / बड़ी खबरें</option>
                        <option value="latest">Latest / ताज़ा खबरें</option>
                        <option value="desh_videsh">National &amp; International / देश-विदेश</option>
                        <option value="trending">Trending / ट्रेंडिंग</option>
                        <option value="breaking">Breaking / ब्रेकिंग</option>
                        <option value="category">Specific Category Slug</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-500 mb-1">
                        Category Slug (if Category)
                      </label>
                      <input
                        type="text"
                        value={blk.categorySlug}
                        onChange={(e) => updateBlock(key, { categorySlug: e.target.value })}
                        placeholder="e.g. politics"
                        disabled={blk.source !== 'category'}
                        className="w-full rounded border border-neutral-300 px-2.5 py-1 text-xs disabled:bg-neutral-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-500 mb-1">
                        Number of Articles
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={blk.limit}
                        onChange={(e) =>
                          updateBlock(key, { limit: Number(e.target.value) || 5 })
                        }
                        className="w-full rounded border border-neutral-300 px-2.5 py-1 text-xs"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Homepage Section Manager */}
        <div className="rounded border border-neutral-200 bg-white p-5">
          <h2 className="font-serif text-lg font-bold mb-4">Homepage Sections Layout</h2>
          <div className="divide-y divide-neutral-200">
            {sortedSections.map((sec, idx) => (
              <div
                key={sec.id}
                className="flex flex-wrap items-center gap-3 py-3 text-sm"
              >
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    className="rounded border p-1 hover:bg-neutral-100"
                    title="Move Up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    className="rounded border p-1 hover:bg-neutral-100"
                    title="Move Down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="checkbox"
                  checked={sec.enabled}
                  onChange={(e) => {
                    const updated = sortedSections.map((s) =>
                      s.id === sec.id ? { ...s, enabled: e.target.checked } : s
                    );
                    setSettings({ ...settings, homepageSections: updated });
                  }}
                />
                <input
                  type="text"
                  value={sec.title}
                  onChange={(e) => {
                    const updated = sortedSections.map((s) =>
                      s.id === sec.id ? { ...s, title: e.target.value } : s
                    );
                    setSettings({ ...settings, homepageSections: updated });
                  }}
                  className="rounded border border-neutral-300 px-2.5 py-1 text-sm font-semibold w-56"
                />
                <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-mono text-neutral-600">
                  {sec.type}
                </span>
                {sec.type === 'category_grid' && (
                  <input
                    type="text"
                    value={sec.categorySlug}
                    onChange={(e) => {
                      const updated = sortedSections.map((s) =>
                        s.id === sec.id ? { ...s, categorySlug: e.target.value } : s
                      );
                      setSettings({ ...settings, homepageSections: updated });
                    }}
                    placeholder="category-slug"
                    className="rounded border border-neutral-300 px-2.5 py-1 text-xs w-36"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Portal Pages Manager (Hindi & English) */}
        <div className="rounded border border-neutral-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-bold">
                Portal Info Pages (Hindi &amp; English — Edit / Manage)
              </h2>
              <p className="text-xs text-neutral-500">
                Edit About Us, Editorial Policy, Privacy Policy, Terms &amp; Conditions, and Disclaimer in both Hindi and English.
              </p>
            </div>
            <button
              type="button"
              onClick={() => resetCmsPage(activeCmsPage.key)}
              className="inline-flex items-center gap-1 rounded border border-neutral-300 px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Default
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {cmsPagesList.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setActiveCmsKey(p.key)}
                className={`rounded px-3 py-1.5 text-xs font-bold border transition-colors ${
                  activeCmsKey === p.key
                    ? 'bg-[#c8102e] border-[#c8102e] text-white'
                    : 'bg-neutral-50 border-neutral-300 text-neutral-700 hover:border-[#c8102e]'
                }`}
              >
                /{p.key}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-neutral-700">
            <input
              type="checkbox"
              checked={activeCmsPage.enabled}
              onChange={(e) => toggleCmsEnabled(activeCmsPage.key, e.target.checked)}
            />
            Page Enabled on Public Site
          </label>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Hindi Editor */}
            <div className="rounded border border-neutral-200 bg-neutral-50/60 p-4 space-y-3">
              <span className="inline-block rounded bg-[#c8102e] px-2 py-0.5 text-[10px] font-bold text-white">
                हिन्दी (Hindi Content)
              </span>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Title (HI)</label>
                <input
                  type="text"
                  value={activeCmsPage.hi.title}
                  onChange={(e) => updateCmsPage(activeCmsPage.key, 'hi', 'title', e.target.value)}
                  className="w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Subtitle (HI)</label>
                <input
                  type="text"
                  value={activeCmsPage.hi.subtitle}
                  onChange={(e) => updateCmsPage(activeCmsPage.key, 'hi', 'subtitle', e.target.value)}
                  className="w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Content (HI)</label>
                <textarea
                  rows={6}
                  value={activeCmsPage.hi.content}
                  onChange={(e) => updateCmsPage(activeCmsPage.key, 'hi', 'content', e.target.value)}
                  className="w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* English Editor */}
            <div className="rounded border border-neutral-200 bg-neutral-50/60 p-4 space-y-3">
              <span className="inline-block rounded bg-neutral-900 px-2 py-0.5 text-[10px] font-bold text-white">
                English Content
              </span>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Title (EN)</label>
                <input
                  type="text"
                  value={activeCmsPage.en.title}
                  onChange={(e) => updateCmsPage(activeCmsPage.key, 'en', 'title', e.target.value)}
                  className="w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Subtitle (EN)</label>
                <input
                  type="text"
                  value={activeCmsPage.en.subtitle}
                  onChange={(e) => updateCmsPage(activeCmsPage.key, 'en', 'subtitle', e.target.value)}
                  className="w-full rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Content (EN)</label>
                <textarea
                  rows={6}
                  value={activeCmsPage.en.content}
                  onChange={(e) => updateCmsPage(activeCmsPage.key, 'en', 'content', e.target.value)}
                  className="w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </form>
      <MediaPickerModal
        open={logoPickerOpen}
        initialType="image"
        onClose={() => setLogoPickerOpen(false)}
        onSelect={(url) => {
          if (settings) setSettings({ ...settings, logoUrl: url });
        }}
      />
    </AdminShell>
  );
}
