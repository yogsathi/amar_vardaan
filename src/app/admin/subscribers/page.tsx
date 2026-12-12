'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { formatDateTime } from '@/lib/utils';
import { Download, Check, X } from 'lucide-react';

interface SubscriberRow {
  _id: string;
  email: string;
  status: string;
  source: string;
  subscribedAt: string;
}

interface ContactRow {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

interface CommentRow {
  _id: string;
  authorName: string;
  authorEmail: string;
  content: string;
  status: string;
  article?: { title: string };
  createdAt: string;
}

export default function AdminSubscribersPage() {
  const [tab, setTab] = useState<'subscribers' | 'contacts' | 'comments'>('subscribers');
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [comments, setComments] = useState<CommentRow[]>([]);

  const loadAll = async () => {
    const [sRes, cRes, mRes] = await Promise.all([
      fetch('/api/subscribers').then((r) => r.json()),
      fetch('/api/contact').then((r) => r.json()),
      fetch('/api/comments?scope=admin').then((r) => r.json()),
    ]);
    if (sRes.success) setSubscribers(sRes.data.subscribers || []);
    if (cRes.success) setContacts(cRes.data.submissions || []);
    if (mRes.success) setComments(mRes.data.comments || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateComment = async (id: string, status: 'approved' | 'rejected') => {
    await fetch(`/api/comments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="font-serif text-2xl font-black text-neutral-950">
          Audience, Inbox &amp; Moderation
        </h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('subscribers')}
            className={`rounded px-3 py-1.5 text-xs font-bold uppercase ${
              tab === 'subscribers' ? 'bg-[#c8102e] text-white' : 'bg-white border'
            }`}
          >
            Subscribers ({subscribers.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('contacts')}
            className={`rounded px-3 py-1.5 text-xs font-bold uppercase ${
              tab === 'contacts' ? 'bg-[#c8102e] text-white' : 'bg-white border'
            }`}
          >
            Contact Inbox ({contacts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('comments')}
            className={`rounded px-3 py-1.5 text-xs font-bold uppercase ${
              tab === 'comments' ? 'bg-[#c8102e] text-white' : 'bg-white border'
            }`}
          >
            Comments ({comments.length})
          </button>
        </div>
      </div>

      {tab === 'subscribers' && (
        <div className="rounded border border-neutral-200 bg-white">
          <div className="flex items-center justify-between border-b p-4">
            <h2 className="font-serif text-lg font-bold">Newsletter Subscribers</h2>
            <a
              href="/api/subscribers?format=csv"
              className="inline-flex items-center gap-1.5 rounded bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#c8102e]"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </a>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Subscribed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {subscribers.map((s) => (
                <tr key={s._id}>
                  <td className="px-4 py-3 font-medium">{s.email}</td>
                  <td className="px-4 py-3 text-xs text-neutral-500">{s.source}</td>
                  <td className="px-4 py-3 text-xs font-bold text-emerald-700">{s.status}</td>
                  <td className="px-4 py-3 text-xs text-neutral-500">
                    {formatDateTime(s.subscribedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'contacts' && (
        <div className="space-y-3">
          {contacts.map((c) => (
            <div key={c._id} className="rounded border border-neutral-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-neutral-900">{c.subject}</p>
                  <p className="text-xs text-neutral-500">
                    {c.name} ({c.email}) &bull; {formatDateTime(c.createdAt)}
                  </p>
                </div>
                <select
                  value={c.status}
                  onChange={async (e) => {
                    await fetch('/api/contact', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ id: c._id, status: e.target.value }),
                    });
                    loadAll();
                  }}
                  className="rounded border border-neutral-300 px-2 py-1 text-xs font-semibold"
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <p className="mt-2 text-sm text-neutral-700">{c.message}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'comments' && (
        <div className="space-y-3">
          {comments.map((cm) => (
            <div key={cm._id} className="rounded border border-neutral-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">
                    {cm.authorName} <span className="text-xs font-normal text-neutral-500">({cm.authorEmail})</span>
                  </p>
                  <p className="text-xs text-[#c8102e]">{cm.article?.title}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-bold uppercase">
                    {cm.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateComment(cm._id, 'approved')}
                    className="rounded bg-emerald-600 p-1.5 text-white"
                    title="Approve"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateComment(cm._id, 'rejected')}
                    className="rounded bg-red-600 p-1.5 text-white"
                    title="Reject"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-sm text-neutral-700">{cm.content}</p>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
