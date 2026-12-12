'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';

function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get('token') || '';
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Could not reset password.');
      } else {
        setMessage(data.message);
        setTimeout(() => router.push('/admin/login'), 2000);
      }
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
      <h1 className="font-serif text-2xl font-black text-neutral-950">Set New Password</h1>
      <p className="mt-1 text-xs text-neutral-500">
        Minimum 8 characters with at least one uppercase letter and one number.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New strong password"
          className="w-full rounded border border-neutral-300 px-3 py-2.5 text-sm focus:border-[#c8102e] focus:outline-none"
        />
        {error && <p className="rounded bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        {message && <p className="rounded bg-emerald-50 p-3 text-xs text-emerald-800">{message}</p>}
        <button
          type="submit"
          disabled={loading || !token}
          className="w-full rounded bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24] disabled:opacity-60"
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
      <div className="mt-4 text-center text-xs">
        <Link href="/admin/login" className="text-neutral-600 hover:text-[#c8102e]">
          &larr; Back to Login
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-4">
      <Suspense fallback={<div className="text-white text-sm">Loading...</div>}>
        <ResetForm />
      </Suspense>
    </div>
  );
}
