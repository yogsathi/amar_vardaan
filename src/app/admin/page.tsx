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
