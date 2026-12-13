'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { setLang } from '@/store/uiSlice';
import {
  FileText,
  PlusCircle,
  User as UserIcon,
  Newspaper,
  LogOut,
  MapPin,
  CheckCircle2,
  Clock,
  Send,
  Image as ImageIcon,
} from 'lucide-react';
import { getRoleLabel, type UserRole } from '@/lib/rbac';
import { formatDate } from '@/lib/utils';
import { AdSlot } from '@/components/public/AdSlot';

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  city?: string;
  bio?: string;
}

interface ReportRow {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  featuredImage?: string;
  status: 'draft' | 'published' | 'scheduled';
  views: number;
  createdAt: string;
  publishedAt?: string;
  category?: { name: string; slug: string };
}

interface CategoryOpt {
  _id: string;
  name: string;
}

const ROLE_HI: Record<UserRole, string> = {
  super_admin: 'सुपर एडमिन',
  admin: 'एडमिन',
  editor: 'संपादक',
  author: 'लेखक',
  reporter: 'संवाददाता',
};

export default function ContributorDashboardPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const lang = useSelector((state: RootState) => state.ui.lang);
  const hi = lang === 'hi';

  const [tab, setTab] = useState<'feed' | 'submit' | 'reports' | 'profile'>('feed');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [myReports, setMyReports] = useState<ReportRow[]>([]);
  const [feed, setFeed] = useState<ReportRow[]>([]);
  const [categories, setCategories] = useState<CategoryOpt[]>([]);
  const [loading, setLoading] = useState(true);

  const [reportForm, setReportForm] = useState({
    title: '',
    subtitle: '',
    category: '',
    shortDescription: '',
    content: '',
    featuredImage: '',
    tags: '',
  });
  const [uploadingImg, setUploadingImg] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');
  const [submitErr, setSubmitErr] = useState('');

  const [profileForm, setProfileForm] = useState({ name: '', city: '', bio: '' });
  const [profileMsg, setProfileMsg] = useState('');

  const loadData = async () => {
    try {
      const meRes = await fetch('/api/auth/me');
      if (!meRes.ok) {
        router.push('/login');
        return;
      }
      const meData = await meRes.json();
      if (!meData.success || !meData.data.user) {
        router.push('/login');
        return;
      }
      const u = meData.data.user as UserProfile;
      setUser(u);
      setProfileForm({ name: u.name || '', city: u.city || '', bio: u.bio || '' });

      const [artRes, catRes] = await Promise.all([
        fetch('/api/contributor/articles').then((r) => r.json()),
        fetch('/api/categories').then((r) => r.json()),
      ]);
      if (artRes.success) {
        setMyReports(artRes.data.myReports || []);
        setFeed(artRes.data.communityFeed || []);
      }
      if (catRes.success) {
        const list = catRes.data.categories || [];
        setCategories(list);
        if (list.length > 0 && !reportForm.category) {
          setReportForm((prev) => ({ ...prev, category: list[0]._id }));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', reportForm.title || file.name);
      const res = await fetch('/api/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        setReportForm((prev) => ({ ...prev, featuredImage: data.data.media.url }));
      } else {
        alert(data.error || 'Image upload failed');
      }
    } finally {
      setUploadingImg(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMsg('');
    setSubmitErr('');
    const res = await fetch('/api/contributor/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...reportForm,
        tags: reportForm.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setSubmitErr(data.error || (hi ? 'रिपोर्ट सबमिट नहीं हो सकी' : 'Could not submit report'));
      return;
    }
    setSubmitMsg(
      hi
        ? 'रिपोर्ट सबमिट हो गई है! एडमिन/संपादक की स्वीकृति के बाद वेबसाइट पर प्रकाशित होगी।'
        : data.data.message
    );
    setReportForm({
      title: '',
      subtitle: '',
      category: categories[0]?._id || '',
      shortDescription: '',
      content: '',
      featuredImage: '',
      tags: '',
    });
    loadData();
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    const res = await fetch('/api/contributor/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileForm),
    });
    const data = await res.json();
    if (data.success) {
      setProfileMsg(hi ? 'प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई!' : 'Profile updated successfully!');
      loadData();
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-neutral-500">
        {hi ? 'डैशबोर्ड लोड हो रहा है...' : 'Loading contributor dashboard...'}
      </div>
    );
  }

  if (!user) return null;

  const publishedCount = myReports.filter((r) => r.status === 'published').length;

  return (
    <div className="bg-neutral-50 min-h-screen py-6">
      <div className="mx-auto max-w-7xl px-4">
        {/* Top Language Switcher Bar inside Dashboard */}
        <div className="mb-4 flex items-center justify-between">
          <h1 className="font-serif text-lg font-black text-neutral-950">
            {hi ? 'पत्रकार एवं योगदानकर्ता पोर्टल' : 'Reporter & Contributor Portal'}
          </h1>
          <div className="inline-flex items-center rounded-lg border border-neutral-300 bg-white p-0.5 text-xs font-bold shadow-2xs">
            <button
              type="button"
              onClick={() => {
                dispatch(setLang('en'));
                localStorage.setItem('av_lang', 'en');
              }}
              className={`rounded-md px-3 py-1 ${!hi ? 'bg-[#c8102e] text-white' : 'text-neutral-700'}`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch(setLang('hi'));
                localStorage.setItem('av_lang', 'hi');
              }}
              className={`rounded-md px-3 py-1 ${hi ? 'bg-[#c8102e] text-white' : 'text-neutral-700'}`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN: Profile Card + Bilingual Menu */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#c8102e] text-white font-serif text-xl font-black">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-bold text-neutral-950">{user.name}</h2>
                  <p className="truncate text-xs text-neutral-500">{user.email}</p>
                  <span className="mt-1 inline-block rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#c8102e]">
                    {hi ? `सत्यापित ${ROLE_HI[user.role]}` : `Verified ${getRoleLabel(user.role)}`}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-neutral-100 pt-3 text-xs">
                <div className="rounded bg-neutral-50 p-2">
                  <span className="block text-[10px] text-neutral-500 uppercase">
                    {hi ? 'जिला / क्षेत्र' : 'City / Beat'}
                  </span>
                  <span className="font-bold text-neutral-900 flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3 text-[#c8102e]" />
                    {user.city || (hi ? 'सेट नहीं' : 'Not set')}
                  </span>
                </div>
                <div className="rounded bg-neutral-50 p-2">
                  <span className="block text-[10px] text-neutral-500 uppercase">
                    {hi ? 'कुल रिपोर्ट्स' : 'Total Reports'}
                  </span>
                  <span className="font-bold text-[#c8102e] mt-0.5 block">
                    {myReports.length} ({publishedCount} {hi ? 'लाइव' : 'Live'})
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-2 shadow-xs space-y-1 text-sm font-semibold">
              <button
                type="button"
                onClick={() => setTab('feed')}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left ${
                  tab === 'feed'
                    ? 'bg-[#c8102e] text-white'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <Newspaper className="h-4 w-4" />
                {hi ? 'कम्युनिटी / न्यूज़ फ़ीड' : 'Newsroom Feed'}
              </button>
              <button
                type="button"
                onClick={() => setTab('submit')}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left ${
                  tab === 'submit'
                    ? 'bg-[#c8102e] text-white'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <PlusCircle className="h-4 w-4" />
                {hi ? 'रिपोर्ट दर्ज करें' : 'Submit News Report'}
              </button>
              <button
                type="button"
                onClick={() => setTab('reports')}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left ${
                  tab === 'reports'
                    ? 'bg-[#c8102e] text-white'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4" />
                  {hi ? 'मेरी खबरें व स्थिति' : 'My Reports & Status'}
                </span>
                <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-bold text-neutral-800">
                  {myReports.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setTab('profile')}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left ${
                  tab === 'profile'
                    ? 'bg-[#c8102e] text-white'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <UserIcon className="h-4 w-4" />
                {hi ? 'मेरी प्रोफ़ाइल' : 'My Profile'}
              </button>
              <Link
                href="/epaper"
                className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-neutral-700 hover:bg-neutral-100"
              >
                <Newspaper className="h-4 w-4" />
                {hi ? 'दैनिक ई-पेपर' : 'Daily ePaper'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                {hi ? 'लॉगआउट' : 'Sign Out'}
              </button>
            </div>
          </aside>

          {/* CENTER COLUMN */}
          <main className="lg:col-span-6 space-y-5">
            {tab === 'feed' && (
              <>
                <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs">
                  <p className="text-sm font-semibold text-neutral-800">
                    {hi
                      ? `आपके क्षेत्र में क्या ताज़ा खबर या अपडेट है, ${user.name}?`
                      : `Have a breaking update or ground report from your beat, ${user.name}?`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('submit')}
                    className="mt-3 inline-flex items-center gap-2 rounded bg-[#c8102e] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#9e0c24]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {hi ? 'नई रिपोर्ट दर्ज करें' : 'File a News Report'}
                  </button>
                </div>

                <div className="space-y-3">
                  {feed.map((item) => (
                    <article
                      key={item._id}
                      className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs"
                    >
                      <div className="flex items-center justify-between text-xs text-neutral-500">
                        <span className="font-bold uppercase text-[#c8102e]">
                          {item.category?.name || (hi ? 'समाचार' : 'News')}
                        </span>
                        <span>{formatDate(item.publishedAt || item.createdAt)}</span>
                      </div>
                      <h3 className="mt-1.5 font-serif text-lg font-bold text-neutral-950 hover:text-[#c8102e]">
                        <Link href={`/news/${item.slug}`}>{item.title}</Link>
                      </h3>
                      <p className="mt-1.5 text-sm text-neutral-600 line-clamp-2">
                        {item.shortDescription}
                      </p>
                    </article>
                  ))}
                </div>
              </>
            )}

            {tab === 'submit' && (
              <form
                onSubmit={handleReportSubmit}
                className="rounded-xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4"
              >
                <div>
                  <h2 className="font-serif text-xl font-black text-neutral-950">
                    {hi ? 'समाचार रिपोर्ट दर्ज करें' : 'Submit News Report'}
                  </h2>
                  <p className="text-xs text-neutral-500">
                    {hi
                      ? 'रिपोर्ट एडमिन/संपादक की स्वीकृति के बाद वेबसाइट पर प्रकाशित की जाएगी।'
                      : 'Reports are submitted for Admin/Editor review before going live on the website.'}
                  </p>
                </div>

                <input
                  type="text"
                  required
                  placeholder={hi ? 'समाचार शीर्षक (Headline) *' : 'Headline *'}
                  value={reportForm.title}
                  onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm font-semibold"
                />
                <input
                  type="text"
                  placeholder={hi ? 'उप-शीर्षक (वैकल्पिक)' : 'Subheadline (optional)'}
                  value={reportForm.subtitle}
                  onChange={(e) => setReportForm({ ...reportForm, subtitle: e.target.value })}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <select
                    required
                    value={reportForm.category}
                    onChange={(e) => setReportForm({ ...reportForm, category: e.target.value })}
                    className="rounded border border-neutral-300 px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder={hi ? 'टैग्स (कॉमा से अलग करें)' : 'Tags (comma-separated)'}
                    value={reportForm.tags}
                    onChange={(e) => setReportForm({ ...reportForm, tags: e.target.value })}
                    className="rounded border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder={hi ? 'संक्षिप्त विवरण *' : 'Short Summary *'}
                  value={reportForm.shortDescription}
                  onChange={(e) =>
                    setReportForm({ ...reportForm, shortDescription: e.target.value })
                  }
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                />
                <textarea
                  rows={7}
                  required
                  placeholder={hi ? 'पूरी खबर यहाँ लिखें *' : 'Full Report Story *'}
                  value={reportForm.content}
                  onChange={(e) => setReportForm({ ...reportForm, content: e.target.value })}
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                />

                <div className="rounded border border-neutral-200 bg-neutral-50 p-3 space-y-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-neutral-800">
                    <ImageIcon className="h-4 w-4 text-[#c8102e]" />
                    {uploadingImg
                      ? hi
                        ? 'WebP में कन्वर्ट हो रहा है...'
                        : 'Compressing to WebP...'
                      : hi
                        ? 'फ़ोटो अपलोड करें (Auto WebP)'
                        : 'Upload Photo (Auto WebP)'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  {reportForm.featuredImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={reportForm.featuredImage}
                      alt="Report preview"
                      className="h-32 w-auto rounded border"
                    />
                  )}
                </div>

                {submitErr && <p className="text-xs text-red-600">{submitErr}</p>}
                {submitMsg && (
                  <p className="rounded bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                    {submitMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded bg-[#c8102e] py-2.5 text-sm font-bold text-white hover:bg-[#9e0c24]"
                >
                  {hi ? 'एडमिन स्वीकृति के लिए रिपोर्ट भेजें' : 'Submit Report for Admin Approval'}
                </button>
              </form>
            )}

            {tab === 'reports' && (
              <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-xs space-y-4">
                <h2 className="font-serif text-xl font-black text-neutral-950">
                  {hi ? 'मेरी भेजी गई खबरें व स्थिति' : 'My Submitted Reports & Approval Status'}
                </h2>
                {myReports.length === 0 ? (
                  <p className="text-sm text-neutral-500">
                    {hi ? 'आपने अभी तक कोई रिपोर्ट दर्ज नहीं की है।' : 'You have not submitted any reports yet.'}
                  </p>
                ) : (
                  <div className="divide-y divide-neutral-200">
                    {myReports.map((r) => (
                      <div key={r._id} className="py-3 flex items-start justify-between gap-4">
                        <div>
                          <p className="font-bold text-sm text-neutral-900">{r.title}</p>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            {r.category?.name || (hi ? 'समाचार' : 'News')} &bull; {formatDate(r.createdAt)}
                          </p>
                        </div>
                        {r.status === 'published' ? (
                          <Link
                            href={`/news/${r.slug}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {hi ? 'प्रकाशित' : 'Published'}
                          </Link>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                            <Clock className="h-3.5 w-3.5" />
                            {hi ? 'स्वीकृति लंबित' : 'Pending Approval'}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'profile' && (
              <form
                onSubmit={handleProfileSave}
                className="rounded-xl border border-neutral-200 bg-white p-6 shadow-xs space-y-4"
              >
                <h2 className="font-serif text-xl font-black text-neutral-950">
                  {hi ? 'प्रोफ़ाइल अपडेट करें' : 'Update Profile'}
                </h2>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                    {hi ? 'पूरा नाम' : 'Full Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                    {hi ? 'शहर / जिला क्षेत्र' : 'City / District Beat'}
                  </label>
                  <input
                    type="text"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                    className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-700">
                    {hi ? 'परिचय (Bio)' : 'Bio'}
                  </label>
                  <textarea
                    rows={3}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
                  />
                </div>
                {profileMsg && (
                  <p className="text-xs font-medium text-emerald-700">{profileMsg}</p>
                )}
                <button
                  type="submit"
                  className="rounded bg-[#c8102e] px-5 py-2 text-sm font-bold text-white hover:bg-[#9e0c24]"
                >
                  {hi ? 'प्रोफ़ाइल सहेजें' : 'Save Profile'}
                </button>
              </form>
            )}
          </main>

          {/* RIGHT COLUMN */}
          <aside className="lg:col-span-3 space-y-4">
            <AdSlot placement="sidebar" />
          </aside>
        </div>
      </div>
    </div>
  );
}
