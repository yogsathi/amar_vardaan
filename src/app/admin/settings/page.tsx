'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { Save, ArrowUp, ArrowDown } from 'lucide-react';

interface HomepageSection {
  id: string;
  title: string;
  type: string;
  categorySlug: string;
  limit: number;
  enabled: boolean;
  order: number;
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
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingsState | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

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
    return (
      <AdminShell>
        <div className="p-8 text-sm text-neutral-500">Loading settings...</div>
      </AdminShell>
    );
  }

  const sortedSections = [...settings.homepageSections].sort((a, b) => a.order - b.order);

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
      </form>
    </AdminShell>
  );
}
