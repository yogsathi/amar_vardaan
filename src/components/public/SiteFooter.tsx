'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Newspaper, Send } from 'lucide-react';
import type { NavCategory } from './SiteHeader';

export interface FooterSettingsProp {
  siteName: string;
  aboutText: string;
  copyrightText: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    x?: string;
    youtube?: string;
  };
  newsletterHeading: string;
  newsletterDescription: string;
}

export function SiteFooter({
  categories,
  settings,
}: {
  categories: NavCategory[];
  settings: FooterSettingsProp;
}) {
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), source: 'footer' }),
      });
      const data = await res.json();
      setStatusMsg(data.data?.message || data.error || 'Subscribed!');
      if (data.success) setEmail('');
    } catch {
      setStatusMsg('Could not subscribe right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="mt-14 border-t border-neutral-200 bg-neutral-50 text-neutral-700">
      {/* Newsletter Strip */}
      <div id="newsletter" className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold text-neutral-950">
              {settings.newsletterHeading}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-neutral-600">
              {settings.newsletterDescription}
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full max-w-md flex-col gap-1.5">
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full rounded border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 placeholder-neutral-400 focus:border-[#c8102e] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex shrink-0 items-center gap-1.5 rounded bg-[#c8102e] px-5 py-2 text-sm font-bold text-white hover:bg-[#9e0c24] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {loading ? 'Sending...' : 'Subscribe'}
              </button>
            </div>
            {statusMsg && <p className="text-xs font-medium text-emerald-700">{statusMsg}</p>}
          </form>
        </div>
      </div>

      {/* Light Broadsheet Rounded Card Footer (matching reference screenshots 7 & 8) */}
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Card 1: Brand & Editorial Policies */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-xs">
            <Link href="/" className="inline-flex items-center gap-2.5 text-neutral-950">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/amar-vardan-logo.jpg"
                alt={settings.siteName}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-medium text-neutral-700">
              <li><Link href="/about" className="hover:text-[#c8102e]">About Us</Link></li>
              <li><Link href="/advertise" className="hover:text-[#c8102e]">Advertise With Us</Link></li>
              <li><Link href="/terms" className="hover:text-[#c8102e]">Terms &amp; Conditions</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-[#c8102e]">Privacy Policy</Link></li>
              <li><Link href="/editorial-policy" className="hover:text-[#c8102e]">Editorial Policy</Link></li>
              <li><Link href="/disclaimer" className="hover:text-[#c8102e]">Disclaimer</Link></li>
              <li><Link href="/contact" className="hover:text-[#c8102e]">Contact Us</Link></li>
              <li><Link href="/rss.xml" className="hover:text-[#c8102e]">RSS Feed</Link></li>
            </ul>
          </div>

          {/* Card 2: News Sections */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-xs">
            <h3 className="text-sm font-bold text-neutral-950">News &amp; Magazine Sections</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-medium text-neutral-700">
              {categories.slice(0, 12).map((cat) => (
                <li key={cat._id}>
                  <Link href={`/category/${cat.slug}`} className="hover:text-[#c8102e]">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Card 3: Services & Registered Office */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-xs">
            <h3 className="text-sm font-bold text-neutral-950">Services &amp; Newsroom Office</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-medium text-neutral-700 mb-4">
              <li><Link href="/breaking" className="hover:text-[#c8102e]">Breaking News</Link></li>
              <li><Link href="/latest" className="hover:text-[#c8102e]">Latest News</Link></li>
              <li><Link href="/photo-gallery" className="hover:text-[#c8102e]">Photo Gallery</Link></li>
              <li><Link href="/video-gallery" className="hover:text-[#c8102e]">Video Gallery</Link></li>
              <li><Link href="/sitemap" className="hover:text-[#c8102e]">HTML Sitemap</Link></li>
              <li><Link href="/sitemap.xml" className="hover:text-[#c8102e]">XML Sitemap</Link></li>
            </ul>
            <div className="border-t border-neutral-100 pt-3 space-y-1.5 text-xs text-neutral-600">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c8102e]" />
                <span>{settings.contactAddress}</span>
              </p>
              <div className="flex flex-wrap gap-4 pt-1">
                <a
                  href={`tel:${settings.contactPhone.replace(/[^0-9+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-neutral-800 hover:text-[#c8102e]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#c8102e]" />
                  {settings.contactPhone}
                </a>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-neutral-800 hover:text-[#c8102e]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#c8102e]" />
                  {settings.contactEmail}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-neutral-200 bg-white py-4 text-xs text-neutral-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row">
          <span>{settings.copyrightText}</span>
          <div className="flex gap-4">
            <Link href="/sitemap.xml" className="hover:text-neutral-900">
              XML Sitemap
            </Link>
            <Link href="/news-sitemap.xml" className="hover:text-neutral-900">
              News Sitemap
            </Link>
            <Link href="/rss.xml" className="hover:text-neutral-900">
              RSS Feed
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
