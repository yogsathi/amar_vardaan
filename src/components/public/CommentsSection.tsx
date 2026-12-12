'use client';

import React, { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

interface CommentItem {
  _id: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export function CommentsSection({ articleId }: { articleId: string }) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [content, setContent] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/comments?articleId=${articleId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setComments(d.data.comments || []);
      })
      .catch(() => {});
  }, [articleId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articleId,
          authorName: name,
          authorEmail: email,
          content,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(data.data.message);
        setName('');
        setEmail('');
        setContent('');
      } else {
        setMessage(data.error || 'Could not submit comment.');
      }
    } catch {
      setMessage('Error submitting comment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-10 border-t border-neutral-200 pt-8">
      <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-neutral-900">
        <MessageSquare className="h-5 w-5 text-[#c8102e]" />
        Reader Comments ({comments.length})
      </h3>

      <form onSubmit={handleSubmit} className="mt-4 rounded border border-neutral-200 bg-neutral-50 p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="rounded border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your Email (not published)"
            className="rounded border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
          />
        </div>
        <textarea
          required
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share your thoughts respectfully. Comments are moderated before publication."
          className="w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
        />
        <div className="flex items-center justify-between">
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-[#c8102e] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#9e0c24] disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Post Comment'}
          </button>
          {message && <p className="text-xs font-medium text-emerald-700">{message}</p>}
        </div>
      </form>

      <div className="mt-6 space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-neutral-500">No comments yet. Be the first to share your view.</p>
        ) : (
          comments.map((c) => (
            <div key={c._id} className="rounded border border-neutral-200 bg-white p-4">
              <div className="flex items-center justify-between text-xs text-neutral-500">
                <span className="font-bold text-neutral-900">{c.authorName}</span>
                <span>{formatDateTime(c.createdAt)}</span>
              </div>
              <p className="mt-2 text-sm text-neutral-700 leading-relaxed">{c.content}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
