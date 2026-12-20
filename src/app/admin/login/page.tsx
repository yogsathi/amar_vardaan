'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Newspaper, ShieldCheck, Eye, EyeOff } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [requires2FA, setRequires2FA] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          portal: 'admin',
          ...(requires2FA ? { totpCode } : {}),
        }),
      });
      const rawText = await res.text();
      let data: { requires2FA?: boolean; success?: boolean; error?: string } = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        setError(`Server returned ${res.status}. Please make sure the dev server is running.`);
        setLoading(false);
        return;
      }
      if (data.requires2FA) {
        setRequires2FA(true);
        setLoading(false);
        return;
      }
      if (!res.ok || !data.success) {
        setError(data.error || 'Authentication failed');
        setLoading(false);
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-4">
      <div className="w-full max-w-md rounded-lg border border-neutral-800 bg-white p-8 shadow-2xl">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded bg-[#c8102e] text-white">
            <Newspaper className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-black text-neutral-950">
            Amar Vardan CMS
          </h1>
          <p className="mt-1 text-xs font-medium uppercase tracking-wider text-neutral-500">
            Authorized Editorial &amp; Admin Access Only
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded border border-neutral-300 px-3 py-2.5 text-sm focus:border-[#c8102e] focus:outline-none"
              placeholder="editor@amarvardan.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded border border-neutral-300 px-3 py-2.5 pr-10 text-sm focus:border-[#c8102e] focus:outline-none"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-500 hover:text-neutral-800"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {requires2FA && (
            <div className="rounded border border-amber-200 bg-amber-50 p-3">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase text-amber-900">
                <ShieldCheck className="h-4 w-4 text-amber-700" />
                2FA Authenticator Code
              </label>
              <input
                type="text"
                required
                inputMode="numeric"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                className="w-full rounded border border-amber-300 bg-white px-3 py-2 text-sm tracking-widest focus:border-[#c8102e] focus:outline-none"
                placeholder="123456"
              />
            </div>
          )}

          {error && (
            <div className="rounded border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? 'Signing in...' : requires2FA ? 'Verify & Sign In' : 'Sign In to CMS'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-neutral-500">
          <Link href="/admin/forgot-password" className="hover:text-[#c8102e]">
            Forgot password?
          </Link>
          <Link href="/" className="hover:text-neutral-900">
            &larr; Back to Magazine
          </Link>
        </div>
      </div>
    </div>
  );
}
