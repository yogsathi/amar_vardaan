'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { Trash2, ExternalLink } from 'lucide-react';

interface RedirectItem {
  _id: string;
  fromPath: string;
  toPath: string;
  statusCode: number;
}

interface OutreachItem {
  _id: string;
  title: string;
  type: string;
  partnerName: string;
  partnerUrl: string;
  status: string;
  notes: string;
}

export default function AdminSeoPage() {
  const [redirects, setRedirects] = useState<RedirectItem[]>([]);
  const [campaigns, setCampaigns] = useState<OutreachItem[]>([]);

  const [redirForm, setRedirForm] = useState({ fromPath: '', toPath: '', statusCode: 301 });
  const [outreachForm, setOutreachForm] = useState({
    title: '',
    type: 'backlink_outreach',
    partnerName: '',
    partnerUrl: '',
    targetArticleUrl: '',
    status: 'planned',
    notes: '',
  });

  const load = async () => {
    const [rRes, oRes] = await Promise.all([
      fetch('/api/seo/redirects').then((r) => r.json()),
      fetch('/api/seo/outreach').then((r) => r.json()),
    ]);
    if (rRes.success) setRedirects(rRes.data.redirects || []);
    if (oRes.success) setCampaigns(oRes.data.campaigns || []);
  };

  useEffect(() => {
    load();
  }, []);

  const addRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/seo/redirects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(redirForm),
    });
    if (res.ok) {
      setRedirForm({ fromPath: '', toPath: '', statusCode: 301 });
      load();
    }
  };

  const addOutreach = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/seo/outreach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(outreachForm),
    });
    if (res.ok) {
      setOutreachForm({
        title: '',
        type: 'backlink_outreach',
        partnerName: '',
        partnerUrl: '',
        targetArticleUrl: '',
        status: 'planned',
        notes: '',
      });
      load();
    }
  };

  return (
    <AdminShell>
      <h1 className="font-serif text-2xl font-black text-neutral-950 mb-6">
        Technical SEO &amp; Off-Page Outreach
      </h1>

      {/* Technical SEO Endpoints & Google News Checklist */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <a
          href="/sitemap.xml"
          target="_blank"
          className="flex items-center justify-between rounded border border-neutral-200 bg-white p-4 hover:border-[#c8102e]"
        >
          <div>
            <p className="font-bold text-sm">XML Sitemap</p>
            <p className="text-xs text-neutral-500">/sitemap.xml</p>
          </div>
          <ExternalLink className="h-4 w-4 text-[#c8102e]" />
        </a>
        <a
          href="/news-sitemap.xml"
          target="_blank"
          className="flex items-center justify-between rounded border border-neutral-200 bg-white p-4 hover:border-[#c8102e]"
        >
          <div>
            <p className="font-bold text-sm">Google News Sitemap</p>
            <p className="text-xs text-neutral-500">/news-sitemap.xml</p>
          </div>
          <ExternalLink className="h-4 w-4 text-[#c8102e]" />
        </a>
        <a
          href="/rss.xml"
          target="_blank"
          className="flex items-center justify-between rounded border border-neutral-200 bg-white p-4 hover:border-[#c8102e]"
        >
          <div>
            <p className="font-bold text-sm">RSS 2.0 Feed</p>
            <p className="text-xs text-neutral-500">/rss.xml</p>
          </div>
          <ExternalLink className="h-4 w-4 text-[#c8102e]" />
        </a>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Redirect Manager */}
        <div className="rounded border border-neutral-200 bg-white p-5 space-y-4">
          <h2 className="font-serif text-lg font-bold">301 / 302 Redirect Manager</h2>
          <form onSubmit={addRedirect} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="/old-path"
              value={redirForm.fromPath}
              onChange={(e) => setRedirForm({ ...redirForm, fromPath: e.target.value })}
              className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
            />
            <input
              type="text"
              required
              placeholder="/new-path"
              value={redirForm.toPath}
              onChange={(e) => setRedirForm({ ...redirForm, toPath: e.target.value })}
              className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
            />
            <button
              type="submit"
              className="rounded bg-[#c8102e] px-3 py-1.5 text-xs font-bold uppercase text-white"
            >
              Add 301
            </button>
          </form>
          <div className="divide-y divide-neutral-100 text-xs">
            {redirects.map((r) => (
              <div key={r._id} className="flex items-center justify-between py-2">
                <span>
                  <strong>{r.fromPath}</strong> &rarr; {r.toPath} ({r.statusCode})
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/seo/redirects?id=${r._id}`, { method: 'DELETE' });
                    load();
                  }}
                  className="text-neutral-400 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Off-Page SEO Outreach Tracker */}
        <div className="rounded border border-neutral-200 bg-white p-5 space-y-4">
          <h2 className="font-serif text-lg font-bold">Off-Page SEO &amp; PR Outreach Tracker</h2>
          <form onSubmit={addOutreach} className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Campaign Title *"
                value={outreachForm.title}
                onChange={(e) => setOutreachForm({ ...outreachForm, title: e.target.value })}
                className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Publication / Partner *"
                value={outreachForm.partnerName}
                onChange={(e) => setOutreachForm({ ...outreachForm, partnerName: e.target.value })}
                className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={outreachForm.type}
                onChange={(e) => setOutreachForm({ ...outreachForm, type: e.target.value })}
                className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
              >
                <option value="backlink_outreach">Backlink Outreach</option>
                <option value="guest_post">Guest Post / Collab</option>
                <option value="brand_mention">Brand Mention</option>
                <option value="digital_pr">Digital PR Campaign</option>
              </select>
              <button
                type="submit"
                className="rounded bg-neutral-900 px-3 py-1.5 text-xs font-bold uppercase text-white hover:bg-[#c8102e]"
              >
                Log Campaign
              </button>
            </div>
          </form>
          <div className="divide-y divide-neutral-100 text-xs">
            {campaigns.map((c) => (
              <div key={c._id} className="flex items-center justify-between py-2">
                <div>
                  <p className="font-bold text-neutral-900">{c.title}</p>
                  <p className="text-neutral-500">
                    {c.partnerName} &bull; {c.type.replace('_', ' ')} &bull; {c.status}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/seo/outreach?id=${c._id}`, { method: 'DELETE' });
                    load();
                  }}
                  className="text-neutral-400 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
