'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMessage(data.message || data.error || 'Request processed.');
    } catch {
      setMessage('Error sending reset request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
        <h1 className="font-serif text-2xl font-black text-neutral-950">Reset Password</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Enter your CMS email address to receive a password reset link.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@amarvardan.com"
            className="w-full rounded border border-neutral-300 px-3 py-2.5 text-sm focus:border-[#c8102e] focus:outline-none"
          />
          {message && (
            <p className="rounded border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24] disabled:opacity-60"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
        <div className="mt-4 text-center text-xs">
          <Link href="/admin/login" className="text-neutral-600 hover:text-[#c8102e]">
            &larr; Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
