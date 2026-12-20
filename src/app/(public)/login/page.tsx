'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { setLang } from '@/store/uiSlice';
import { Lock, UserPlus, ShieldCheck, Eye, EyeOff } from 'lucide-react';

export default function PublicLoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const lang = useSelector((state: RootState) => state.ui.lang);
  const hi = lang === 'hi';

  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [requires2FA, setRequires2FA] = useState(false);

  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'reporter' as 'reporter' | 'author' | 'editor',
    city: '',
    bio: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          portal: 'public',
          ...(requires2FA ? { totpCode } : {}),
        }),
      });
      const data = await res.json();
      if (data.requires2FA) {
        setRequires2FA(true);
        setLoading(false);
        return;
      }
      if (!res.ok || !data.success) {
        setError(data.error || (hi ? 'गलत ईमेल या पासवर्ड' : 'Invalid credentials'));
        setLoading(false);
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError(hi ? 'नेटवर्क त्रुटि। पुनः प्रयास करें।' : 'Network error. Please try again.');
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regForm),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || (hi ? 'पंजीकरण विफल रहा' : 'Registration failed'));
        setLoading(false);
        return;
      }
      // Auto-login immediately after registration
      const loginRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: regForm.email,
          password: regForm.password,
          portal: 'public',
        }),
      });
      if (loginRes.ok) {
        router.push('/dashboard');
        router.refresh();
        return;
      }
      setSuccessMsg(
        hi
          ? 'पंजीकरण सफल रहा! अब आप लॉगिन कर सकते हैं।'
          : 'Registration successful! You can now sign in.'
      );
      setMode('login');
      setRegForm({
        name: '',
        email: '',
        password: '',
        role: 'reporter',
        city: '',
        bio: '',
      });
    } catch {
      setError(hi ? 'नेटवर्क त्रुटि।' : 'Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex justify-end mb-2">
          <div className="inline-flex rounded border border-neutral-300 bg-neutral-50 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => {
                dispatch(setLang('en'));
                localStorage.setItem('av_lang', 'en');
              }}
              className={`rounded px-2 py-0.5 ${!hi ? 'bg-[#c8102e] text-white' : 'text-neutral-700'}`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch(setLang('hi'));
                localStorage.setItem('av_lang', 'hi');
              }}
              className={`rounded px-2 py-0.5 ${hi ? 'bg-[#c8102e] text-white' : 'text-neutral-700'}`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/amar-vardan-logo.png"
              alt="Amar Vardan Magazine"
              className="mx-auto h-10 w-auto object-contain"
          />
          <h1 className="mt-3 font-serif text-2xl font-black text-neutral-950">
            {hi ? 'हमारे साथ जुड़ें / लॉगिन' : 'Join With Us & Sign In'}
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            {hi
              ? 'पत्रकार, लेखक या संपादक के रूप में जुड़ें या अपने खाते में लॉगिन करें'
              : 'Sign in or apply to join as a Reporter, Author, or Editor'}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-lg border border-neutral-200 bg-neutral-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setSuccessMsg('');
            }}
            className={`rounded-md py-2 transition-colors ${
              mode === 'login' ? 'bg-[#c8102e] text-white' : 'text-neutral-700'
            }`}
          >
            {hi ? 'साइन इन' : 'Sign In'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
            className={`rounded-md py-2 transition-colors ${
              mode === 'register' ? 'bg-[#c8102e] text-white' : 'text-neutral-700'
            }`}
          >
            {hi ? 'नया पंजीकरण' : 'New Registration'}
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                {hi ? 'ईमेल पता' : 'Email Address'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded border border-neutral-300 px-3 py-2.5 text-sm focus:border-[#c8102e] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                {hi ? 'पासवर्ड' : 'Password'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded border border-neutral-300 px-3 py-2.5 pr-10 text-sm focus:border-[#c8102e] focus:outline-none"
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
                  {hi ? '2FA कोड' : '2FA Code'}
                </label>
                <input
                  type="text"
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded border border-amber-300 bg-white px-3 py-2 text-sm"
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
              {loading ? (hi ? 'लॉगिन हो रहा है...' : 'Signing in...') : hi ? 'साइन इन करें' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="mt-6 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                {hi ? 'पूरा नाम *' : 'Full Name *'}
              </label>
              <input
                type="text"
                required
                value={regForm.name}
                onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                placeholder={hi ? 'आपका पूरा नाम' : 'Your Full Name'}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                {hi ? 'ईमेल पता *' : 'Email Address *'}
              </label>
              <input
                type="email"
                required
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  {hi ? 'भूमिका चुनें *' : 'Applying Role *'}
                </label>
                <select
                  value={regForm.role}
                  onChange={(e) =>
                    setRegForm({
                      ...regForm,
                      role: e.target.value as 'reporter' | 'author' | 'editor',
                    })
                  }
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                >
                  <option value="reporter">{hi ? 'संवाददाता / ब्यूरो' : 'Reporter / Bureau'}</option>
                  <option value="author">{hi ? 'लेखक / स्तंभकार' : 'Author / Columnist'}</option>
                  <option value="editor">{hi ? 'संपादक' : 'Editor'}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                  {hi ? 'शहर / जिला' : 'City / District'}
                </label>
                <input
                  type="text"
                  value={regForm.city}
                  onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                  placeholder={hi ? 'जैसे लखनऊ' : 'e.g. Lucknow'}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                {hi ? 'पासवर्ड (कम से कम 8 अक्षर) *' : 'Password (min 8 chars) *'}
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                placeholder={hi ? 'मजबूत पासवर्ड बनाएं' : 'Create a strong password'}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                {hi ? 'अनुभव / परिचय' : 'Brief Experience / Bio'}
              </label>
              <textarea
                rows={2}
                value={regForm.bio}
                onChange={(e) => setRegForm({ ...regForm, bio: e.target.value })}
                placeholder={hi ? 'अपना कार्यक्षेत्र लिखें...' : 'Your beat or journalism background...'}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>

            {error && (
              <div className="rounded border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="rounded border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24] disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {loading
                ? hi
                  ? 'पंजीकरण हो रहा है...'
                  : 'Registering...'
                : hi
                  ? 'पंजीकरण करें और लॉगिन करें'
                  : 'Register & Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
