'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { formatDateTime } from '@/lib/utils';
import {
  FileText,
  Eye,
  FolderTree,
  Users,
  Mail,
  MessageSquare,
  Plus,
} from 'lucide-react';

interface DashboardData {
  stats: {
    totalArticles: number;
    publishedArticles: number;
    draftArticles: number;
    scheduledArticles: number;
    totalCategories: number;
    totalUsers: number;
    totalSubscribers: number;
    unreadContacts: number;
    totalViews: number;
  };
  popularArticles: {
    _id: string;
    title: string;
    slug: string;
    views: number;
    category?: { name: string };
  }[];
  recentActivities: {
    _id: string;
    userEmail: string;
    action: string;
    details: string;
    severity: string;
    createdAt: string;
  }[];
  categoryStats: {
    _id: string;
    name: string;
    count: number;
    views: number;
  }[];
  sevenDaySeries?: {
    date: string;
    label: string;
    events: number;
  }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setData(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-2xl font-black text-neutral-950">Editorial Dashboard</h1>
          <p className="text-sm text-neutral-600">
            Overview of articles, traffic, audience, and recent editorial activity.
          </p>
        </div>
        <Link
          href="/admin/articles/new"
          className="inline-flex items-center gap-1.5 rounded bg-[#c8102e] px-4 py-2 text-sm font-bold text-white hover:bg-[#9e0c24]"
        >
          <Plus className="h-4 w-4" /> New Article
        </Link>
      </div>

      {loading || !data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded bg-white border border-neutral-200" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded border border-neutral-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-neutral-500">
                <span>Total Articles</span>
                <FileText className="h-4 w-4 text-[#c8102e]" />
              </div>
              <p className="mt-2 text-3xl font-black text-neutral-950">{data.stats.totalArticles}</p>
              <p className="mt-1 text-xs text-neutral-500">
                {data.stats.publishedArticles} Published &bull; {data.stats.draftArticles} Drafts &bull;{' '}
                {data.stats.scheduledArticles} Scheduled
              </p>
            </div>

            <div className="rounded border border-neutral-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-neutral-500">
                <span>Total Page Views</span>
                <Eye className="h-4 w-4 text-[#c8102e]" />
              </div>
              <p className="mt-2 text-3xl font-black text-neutral-950">
                {data.stats.totalViews.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-neutral-500">Cumulative article reads</p>
            </div>

            <div className="rounded border border-neutral-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-neutral-500">
                <span>Categories &amp; Team</span>
                <FolderTree className="h-4 w-4 text-[#c8102e]" />
              </div>
              <p className="mt-2 text-3xl font-black text-neutral-950">
                {data.stats.totalCategories}
              </p>
              <p className="mt-1 text-xs text-neutral-500 flex items-center gap-1">
                <Users className="h-3 w-3" /> {data.stats.totalUsers} active staff accounts
              </p>
            </div>

            <div className="rounded border border-neutral-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase text-neutral-500">
                <span>Audience &amp; Inbox</span>
                <Mail className="h-4 w-4 text-[#c8102e]" />
              </div>
              <p className="mt-2 text-3xl font-black text-neutral-950">
                {data.stats.totalSubscribers}
              </p>
              <p className="mt-1 text-xs text-neutral-500 flex items-center gap-1">
                <MessageSquare className="h-3 w-3" /> {data.stats.unreadContacts} unread contact(s)
              </p>
            </div>
          </div>

          {/* Analytics Charts Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* 1. 7-Day Activity & Editorial Pulse Area Chart */}
            <div className="lg:col-span-5 rounded border border-neutral-200 bg-white p-5">
              <h2 className="font-serif text-lg font-bold text-neutral-950">
                7-Day Newsroom Activity
              </h2>
              <p className="text-xs text-neutral-500 mb-4">
                Daily editorial &amp; system events over the past week
              </p>
              {(() => {
                const series = data.sevenDaySeries || [];
                const maxVal = Math.max(4, ...series.map((s) => s.events));
                const w = 360;
                const h = 150;
                const pad = 20;
                const pts = series.map((s, idx) => {
                  const x =
                    series.length <= 1
                      ? w / 2
                      : pad + (idx / (series.length - 1)) * (w - pad * 2);
                  const y = h - pad - (s.events / maxVal) * (h - pad * 2);
                  return { x, y, ...s };
                });
                const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
                const areaPath =
                  pts.length > 0
                    ? `${linePath} L${pts[pts.length - 1].x},${h - pad} L${pts[0].x},${h - pad} Z`
                    : '';

                return (
                  <div className="w-full overflow-hidden">
                    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44">
                      <defs>
                        <linearGradient id="avAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#c8102e" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="#c8102e" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>
                      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#e5e7eb" />
                      {areaPath && <path d={areaPath} fill="url(#avAreaGrad)" />}
                      {linePath && (
                        <path
                          d={linePath}
                          fill="none"
                          stroke="#c8102e"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      )}
                      {pts.map((p) => (
                        <g key={p.date}>
                          <circle cx={p.x} cy={p.y} r="4" fill="#c8102e" stroke="#fff" strokeWidth="1.5" />
                          <text
                            x={p.x}
                            y={h - 4}
                            textAnchor="middle"
                            className="fill-neutral-500 text-[9px]"
                          >
                            {p.label}
                          </text>
                          <text
                            x={p.x}
                            y={p.y - 8}
                            textAnchor="middle"
                            className="fill-neutral-800 text-[9px] font-bold"
                          >
                            {p.events}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                );
              })()}
            </div>

            {/* 2. Category Views Column Chart */}
            <div className="lg:col-span-4 rounded border border-neutral-200 bg-white p-5">
              <h2 className="font-serif text-lg font-bold text-neutral-950">
                Category Views Chart
              </h2>
              <p className="text-xs text-neutral-500 mb-4">
                Top categories by cumulative readership
              </p>
              {data.categoryStats.length === 0 ? (
                <p className="text-xs text-neutral-500 py-10 text-center">No category views yet.</p>
              ) : (
                <div className="flex items-end justify-between gap-2 h-40 pt-4 border-b border-neutral-200 px-1">
                  {data.categoryStats.slice(0, 6).map((cat) => {
                    const maxViews = Math.max(1, ...data.categoryStats.map((c) => c.views));
                    const heightPct = Math.max(8, Math.round((cat.views / maxViews) * 100));
                    return (
                      <div
                        key={cat._id || cat.name}
                        className="flex flex-1 flex-col items-center justify-end h-full group"
                      >
                        <span className="text-[10px] font-bold text-neutral-700 mb-1">
                          {cat.views}
                        </span>
                        <div
                          className="w-full max-w-[34px] rounded-t bg-[#c8102e] group-hover:bg-neutral-900 transition-colors"
                          style={{ height: `${heightPct}%` }}
                          title={`${cat.name}: ${cat.views} views`}
                        />
                        <span className="mt-1.5 text-[10px] font-medium text-neutral-600 truncate max-w-[54px]">
                          {cat.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. Article Status Donut Chart */}
            <div className="lg:col-span-3 rounded border border-neutral-200 bg-white p-5 flex flex-col justify-between">
              <div>
                <h2 className="font-serif text-lg font-bold text-neutral-950">Content Status</h2>
                <p className="text-xs text-neutral-500 mb-3">Published vs Draft vs Scheduled</p>
              </div>
              {(() => {
                const total = Math.max(1, data.stats.totalArticles);
                const pubPct = (data.stats.publishedArticles / total) * 100;
                const draftPct = (data.stats.draftArticles / total) * 100;
                const schedPct = (data.stats.scheduledArticles / total) * 100;
                return (
                  <div className="flex flex-col items-center gap-4">
                    <svg viewBox="0 0 36 36" className="h-32 w-32 -rotate-90">
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#e5e7eb"
                        strokeWidth="3.5"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="3.5"
                        strokeDasharray={`${pubPct} ${100 - pubPct}`}
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#f59e0b"
                        strokeWidth="3.5"
                        strokeDasharray={`${draftPct} ${100 - draftPct}`}
                        strokeDashoffset={-pubPct}
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="transparent"
                        stroke="#3b82f6"
                        strokeWidth="3.5"
                        strokeDasharray={`${schedPct} ${100 - schedPct}`}
                        strokeDashoffset={-(pubPct + draftPct)}
                      />
                    </svg>
                    <div className="w-full space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Published
                        </span>
                        <span className="font-bold">{data.stats.publishedArticles}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Drafts
                        </span>
                        <span className="font-bold">{data.stats.draftArticles}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Scheduled
                        </span>
                        <span className="font-bold">{data.stats.scheduledArticles}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Popular Articles */}
            <div className="lg:col-span-7 rounded border border-neutral-200 bg-white p-5">
              <h2 className="font-serif text-lg font-bold text-neutral-950 mb-4">
                Most Popular Articles
              </h2>
              <div className="divide-y divide-neutral-100">
                {data.popularArticles.map((art) => (
                  <div key={art._id} className="flex items-center justify-between py-2.5 text-sm">
                    <div className="min-w-0 pr-4">
                      <Link
                        href={`/admin/articles/${art._id}`}
                        className="font-semibold text-neutral-900 hover:text-[#c8102e] line-clamp-1"
                      >
                        {art.title}
                      </Link>
                      <span className="text-xs text-neutral-500">
                        {art.category?.name || 'Uncategorized'}
                      </span>
                    </div>
                    <span className="shrink-0 rounded bg-neutral-100 px-2.5 py-1 text-xs font-bold text-neutral-800">
                      {art.views.toLocaleString()} views
                    </span>
                  </div>
                ))}
                {data.popularArticles.length === 0 && (
                  <p className="text-sm text-neutral-500">No published articles yet.</p>
                )}
              </div>
            </div>

            {/* Category Traffic Analytics */}
            <div className="lg:col-span-5 rounded border border-neutral-200 bg-white p-5">
              <h2 className="font-serif text-lg font-bold text-neutral-950 mb-4">
                Traffic by Category
              </h2>
              <div className="space-y-3">
                {data.categoryStats.map((cat) => {
                  const maxViews = Math.max(1, ...data.categoryStats.map((c) => c.views));
                  const pct = Math.round((cat.views / maxViews) * 100);
                  return (
                    <div key={cat._id || cat.name}>
                      <div className="flex justify-between text-xs font-semibold text-neutral-700">
                        <span>{cat.name} ({cat.count})</span>
                        <span>{cat.views.toLocaleString()} views</span>
                      </div>
                      <div className="mt-1 h-2 w-full rounded bg-neutral-100 overflow-hidden">
                        <div className="h-full bg-[#c8102e]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
                {data.categoryStats.length === 0 && (
                  <p className="text-sm text-neutral-500">No category traffic data yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="rounded border border-neutral-200 bg-white p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg font-bold text-neutral-950">Recent Activities</h2>
              <Link href="/admin/logs" className="text-xs font-bold text-[#c8102e] hover:underline">
                View Full Logs
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500 uppercase">
                    <th className="py-2 pr-4">Time</th>
                    <th className="py-2 pr-4">User</th>
                    <th className="py-2 pr-4">Action</th>
                    <th className="py-2">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {data.recentActivities.map((log) => (
                    <tr key={log._id}>
                      <td className="py-2 pr-4 whitespace-nowrap text-neutral-500">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="py-2 pr-4 font-medium text-neutral-900">{log.userEmail}</td>
                      <td className="py-2 pr-4">
                        <span
                          className={`rounded px-2 py-0.5 font-bold ${
                            log.severity === 'security'
                              ? 'bg-red-100 text-red-800'
                              : log.severity === 'warning'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-neutral-100 text-neutral-800'
                          }`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="py-2 text-neutral-600">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
