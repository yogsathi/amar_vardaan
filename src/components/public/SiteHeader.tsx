'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { setLang } from '@/store/uiSlice';
import { translateCategory } from '@/lib/i18n';
import {
  Search,
  Menu,
  X,
  ChevronRight,
  MapPin,
  Tv,
  Rss,
  Facebook,
  Youtube,
  Instagram,
  Linkedin,
  CloudSun,
  ChevronDown,
  LocateFixed,
} from 'lucide-react';

export interface NavCategory {
  _id: string;
  name: string;
  slug: string;
}

export interface InTheNewsItem {
  _id: string;
  title: string;
  slug: string;
}

export interface HeaderSettingsProp {
  siteName: string;
  tagline: string;
  logoUrl?: string;
  contactEmail: string;
  contactPhone: string;
  showSearch: boolean;
  showNewsletterBtn: boolean;
  customAnnouncement?: string;
  socialLinks?: {
    facebook?: string;
    x?: string;
    youtube?: string;
    instagram?: string;
    linkedin?: string;
  };
}

const INDIA_LOCATIONS: { state: string; stateHi: string; cities: { name: string; lat: number; lon: number }[] }[] = [
  {
    state: 'Uttar Pradesh',
    stateHi: 'उत्तर प्रदेश',
    cities: [
      { name: 'Lucknow', lat: 26.8467, lon: 80.9462 },
      { name: 'Kanpur', lat: 26.4499, lon: 80.3319 },
      { name: 'Varanasi', lat: 25.3176, lon: 82.9739 },
      { name: 'Prayagraj', lat: 25.4358, lon: 81.8463 },
      { name: 'Noida', lat: 28.5355, lon: 77.391 },
      { name: 'Agra', lat: 27.1767, lon: 78.0081 },
      { name: 'Meerut', lat: 28.9845, lon: 77.7064 },
    ],
  },
  {
    state: 'Delhi NCR',
    stateHi: 'दिल्ली एनसीआर',
    cities: [
      { name: 'New Delhi', lat: 28.6139, lon: 77.209 },
      { name: 'Gurugram', lat: 28.4595, lon: 77.0266 },
      { name: 'Ghaziabad', lat: 28.6692, lon: 77.4538 },
    ],
  },
  {
    state: 'Maharashtra',
    stateHi: 'महाराष्ट्र',
    cities: [
      { name: 'Mumbai', lat: 19.076, lon: 72.8777 },
      { name: 'Pune', lat: 18.5204, lon: 73.8567 },
      { name: 'Nagpur', lat: 21.1458, lon: 79.0882 },
    ],
  },
  {
    state: 'Bihar',
    stateHi: 'बिहार',
    cities: [
      { name: 'Patna', lat: 25.5941, lon: 85.1376 },
      { name: 'Gaya', lat: 24.7914, lon: 85.0002 },
    ],
  },
  {
    state: 'Madhya Pradesh',
    stateHi: 'मध्य प्रदेश',
    cities: [
      { name: 'Bhopal', lat: 23.2599, lon: 77.4126 },
      { name: 'Indore', lat: 22.7196, lon: 75.8577 },
    ],
  },
  {
    state: 'Rajasthan',
    stateHi: 'राजस्थान',
    cities: [
      { name: 'Jaipur', lat: 26.9124, lon: 75.7873 },
      { name: 'Udaipur', lat: 24.5854, lon: 73.7125 },
    ],
  },
];

export function SiteHeader({
  categories,
  settings,
  inTheNews = [],
}: {
  categories: NavCategory[];
  settings: HeaderSettingsProp;
  inTheNews?: InTheNewsItem[];
}) {
  const router = useRouter();
  const dispatch = useDispatch();
  const lang = useSelector((state: RootState) => state.ui.lang);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<{ name: string; role: string } | null>(null);
  const [cityName, setCityName] = useState('Lucknow');
  const [tempC, setTempC] = useState<string | null>(null);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedState, setSelectedState] = useState('Uttar Pradesh');
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<
    { _id: string; title: string; slug: string; category?: { name: string } }[]
  >([]);

  const nowFormatted = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const timeFormatted = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());

  const fetchWeather = async (lat: number, lon: number, label?: string) => {
    try {
      const wRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m`
      );
      const wData = await wRes.json();
      if (wData?.current?.temperature_2m !== undefined) {
        setTempC(`${Math.round(wData.current.temperature_2m)}°C`);
      }
      if (!label) {
        const gRes = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
        );
        const gData = await gRes.json();
        const detected = gData?.city || gData?.locality || gData?.principalSubdivision;
        if (detected) {
          setCityName(detected);
          localStorage.setItem(
            'av_user_location',
            JSON.stringify({ name: detected, lat, lon })
          );
        }
      } else {
        setCityName(label);
        localStorage.setItem('av_user_location', JSON.stringify({ name: label, lat, lon }));
      }
    } catch {
      // Ignore network errors silently
    }
  };

  const detectUserLocation = () => {
    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchWeather(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          fetchWeather(26.8467, 80.9462, 'Lucknow');
        },
        { timeout: 6000 }
      );
    } else {
      fetchWeather(26.8467, 80.9462, 'Lucknow');
    }
  };

  useEffect(() => {
    const savedLang = typeof window !== 'undefined' ? localStorage.getItem('av_lang') : null;
    if (savedLang === 'hi' || savedLang === 'en') {
      dispatch(setLang(savedLang));
    }
    const savedLoc = typeof window !== 'undefined' ? localStorage.getItem('av_user_location') : null;
    if (savedLoc) {
      try {
        const parsed = JSON.parse(savedLoc);
        if (parsed.lat && parsed.lon) {
          fetchWeather(parsed.lat, parsed.lon, parsed.name);
        }
      } catch {
        detectUserLocation();
      }
    } else {
      detectUserLocation();
    }

    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && d.data?.user) {
          setLoggedInUser({ name: d.data.user.name, role: d.data.user.role });
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const toggleLang = (next: 'en' | 'hi') => {
    dispatch(setLang(next));
    if (typeof window !== 'undefined') {
      localStorage.setItem('av_lang', next);
      document.cookie = `av_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
    }
    router.refresh();
  };

  useEffect(() => {
    if (!searchOpen || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}&suggest=true`);
        const data = await res.json();
        if (data.success) {
          setSuggestions(data.data.suggestions || []);
        }
      } catch {
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <header className="bg-white">
        {/* 1. Top Utility Bar (Edition, Date/Time, Location | Read ePaper, Subscribe, Sign In, Social Icons) */}
        <div className="border-b border-neutral-200 bg-white text-[11px] text-neutral-600">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 gap-2">
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar whitespace-nowrap">
              <span className="font-semibold text-neutral-800">
                Edition <span className="ml-1 rounded bg-neutral-100 px-1.5 py-0.5 font-bold">IN</span>
              </span>
              <span className="text-neutral-300">|</span>
              <div className="inline-flex items-center rounded border border-neutral-300 bg-neutral-50 p-0.5 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => toggleLang('hi')}
                  className={`rounded px-1.5 py-0.5 ${
                    lang === 'hi' ? 'bg-[#c8102e] text-white' : 'text-neutral-700'
                  }`}
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  onClick={() => toggleLang('en')}
                  className={`rounded px-1.5 py-0.5 ${
                    lang === 'en' ? 'bg-[#c8102e] text-white' : 'text-neutral-700'
                  }`}
                >
                  EN
                </button>
              </div>
              <span className="hidden sm:inline text-neutral-300">|</span>
              <span className="hidden md:inline">
                {nowFormatted} | Updated {timeFormatted} IST
              </span>
              <span className="hidden lg:inline text-neutral-300">|</span>
              <button
                type="button"
                onClick={() => setLocationOpen((v) => !v)}
                className="inline-flex items-center gap-1 font-semibold text-neutral-800 hover:text-[#c8102e]"
                title={lang === 'hi' ? 'अपना शहर बदलें' : 'Change location'}
              >
                <MapPin className="h-3 w-3 text-[#c8102e]" />
                <span>{cityName}</span>
                {tempC && (
                  <span className="inline-flex items-center gap-0.5 text-neutral-600 font-medium">
                    <CloudSun className="h-3 w-3 text-amber-500 ml-0.5" />
                    {tempC}
                  </span>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href="/epaper"
                className="hidden sm:inline-block rounded border border-neutral-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-neutral-800 hover:border-[#c8102e] hover:text-[#c8102e]"
              >
                {lang === 'hi' ? 'ई-पेपर पढ़ें' : 'Read ePaper'}
              </Link>
              {settings.showNewsletterBtn && (
                <Link
                  href="/#newsletter"
                  className="rounded bg-[#c8102e] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#9e0c24] transition-colors"
                >
                  {lang === 'hi' ? 'सदस्यता' : 'Subscribe'}
                </Link>
              )}
              <Link
                href={loggedInUser ? '/dashboard' : '/login'}
                className="rounded border border-neutral-900 bg-neutral-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#c8102e] hover:border-[#c8102e]"
              >
                {lang === 'hi' ? 'हमारे साथ जुड़ें' : 'Join With Us'}
              </Link>

              <div className="hidden md:flex items-center gap-1.5 pl-1">
                <a
                  href={settings.socialLinks?.facebook || 'https://facebook.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 hover:border-[#c8102e] hover:text-[#c8102e]"
                >
                  <Facebook className="h-3 w-3" />
                </a>
                <Link
                  href="/rss.xml"
                  aria-label="RSS Feed"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 hover:border-[#c8102e] hover:text-[#c8102e]"
                >
                  <Rss className="h-3 w-3" />
                </Link>
                <a
                  href={settings.socialLinks?.youtube || 'https://youtube.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 hover:border-[#c8102e] hover:text-[#c8102e]"
                >
                  <Youtube className="h-3 w-3" />
                </a>
                <a
                  href={settings.socialLinks?.instagram || 'https://instagram.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 hover:border-[#c8102e] hover:text-[#c8102e]"
                >
                  <Instagram className="h-3 w-3" />
                </a>
                <a
                  href={settings.socialLinks?.linkedin || 'https://linkedin.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 hover:border-[#c8102e] hover:text-[#c8102e]"
                >
                  <Linkedin className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Centered Broadsheet Masthead (compact vertical padding) */}
        <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-1">
          <Link href="/" className="text-center group">
            {settings.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logoUrl}
                alt={settings.siteName}
                className="mx-auto h-10 sm:h-11 md:h-12 w-auto object-contain"
              />
            ) : (
              <span className="block font-serif text-3xl sm:text-4xl font-black uppercase tracking-tight text-neutral-950 leading-none py-1">
                {settings.siteName}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* 3. Sticky Clean White Category Navigation Bar (pinned for entire page scroll) */}
      <nav
        aria-label="Primary Categories"
        className="sticky top-0 z-40 border-y border-neutral-200 bg-white shadow-2xs"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 gap-2 sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center overflow-x-auto no-scrollbar gap-4 sm:gap-5 text-[13px] font-semibold text-neutral-800">
            <Link
              href="/"
              title="Home"
              className="shrink-0 font-black text-neutral-950 hover:text-[#c8102e] px-1 py-0.5 rounded"
            >
              AV<span className="text-[#c8102e]">+</span>
            </Link>
            <Link href="/video-gallery" className="shrink-0 hover:text-[#c8102e]">
              {lang === 'hi' ? 'वीडियो' : 'Videos'}
            </Link>
            <Link href="/latest" className="shrink-0 hover:text-[#c8102e]">
              {lang === 'hi' ? 'ताज़ा खबरें' : 'Latest'}
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/category/${cat.slug}`}
                className="shrink-0 hover:text-[#c8102e] transition-colors"
              >
                {translateCategory(cat.name, cat.slug, lang)}
              </Link>
            ))}
            <Link href="/photo-gallery" className="shrink-0 hover:text-[#c8102e]">
              {lang === 'hi' ? 'फोटो' : 'Photos'}
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLocationOpen((v) => !v)}
              className="hidden md:inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-50 px-2.5 py-1 text-xs font-bold text-neutral-800 hover:border-[#c8102e] hover:text-[#c8102e]"
            >
              <MapPin className="h-3 w-3 text-[#c8102e]" />
              <span>{lang === 'hi' ? 'राज्य / शहर' : 'State / City'}</span>
              <ChevronDown className="h-3 w-3" />
            </button>
            <Link
              href="/breaking"
              className="inline-flex items-center gap-1.5 rounded border border-neutral-300 bg-white px-2.5 py-1 text-xs font-bold text-neutral-900 hover:border-[#c8102e] hover:text-[#c8102e]"
            >
              <Tv className="h-3.5 w-3.5 text-[#c8102e]" />
              <span>{lang === 'hi' ? 'लाइव' : 'Live'}</span>
            </Link>
            {settings.showSearch && (
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                className="p-1.5 text-neutral-700 hover:text-[#c8102e]"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-1.5 text-neutral-700 hover:text-[#c8102e]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* 4. "In The News" Sub-bar */}
      {inTheNews.length > 0 && (
        <div className="border-b border-neutral-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center gap-5 overflow-x-auto no-scrollbar px-4 py-2 text-xs">
            <span className="shrink-0 font-bold text-[#c8102e]">
              {lang === 'hi' ? 'सुर्खियों में' : 'In The News'}
            </span>
            {inTheNews.map((item) => (
              <Link
                key={item._id}
                href={`/news/${item.slug}`}
                className="shrink-0 text-neutral-700 hover:text-[#c8102e] max-w-[220px] truncate"
              >
                {item.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* State & City Location Filter Bar */}
      {locationOpen && (
        <div className="border-b border-neutral-200 bg-neutral-50 px-4 py-4">
          <div className="mx-auto max-w-5xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase text-neutral-700">
                {lang === 'hi'
                  ? 'राज्य और शहर के अनुसार खबरें व मौसम चुनें'
                  : 'Filter News & Weather by State / City'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    detectUserLocation();
                    setLocationOpen(false);
                  }}
                  className="inline-flex items-center gap-1 rounded bg-[#c8102e] px-3 py-1 text-xs font-bold text-white hover:bg-[#9e0c24]"
                >
                  <LocateFixed className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'मेरी वर्तमान लोकेशन' : 'Detect My Location'}
                </button>
                <button
                  type="button"
                  onClick={() => setLocationOpen(false)}
                  className="rounded border border-neutral-300 bg-white p-1 text-neutral-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {INDIA_LOCATIONS.map((loc) => (
                <button
                  key={loc.state}
                  type="button"
                  onClick={() => setSelectedState(loc.state)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                    selectedState === loc.state
                      ? 'bg-neutral-950 text-white'
                      : 'bg-white border border-neutral-300 text-neutral-700 hover:border-[#c8102e]'
                  }`}
                >
                  {lang === 'hi' ? loc.stateHi : loc.state}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {INDIA_LOCATIONS.find((l) => l.state === selectedState)?.cities.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    fetchWeather(c.lat, c.lon, c.name);
                    setLocationOpen(false);
                    router.push(`/search?q=${encodeURIComponent(c.name)}`);
                  }}
                  className="rounded border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800 hover:border-[#c8102e] hover:text-[#c8102e]"
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {searchOpen && (
        <div className="border-b border-neutral-200 bg-neutral-50 px-4 py-4">
          <div className="mx-auto max-w-3xl">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search headlines, topics, tags, or authors..."
                autoFocus
                className="w-full rounded border border-neutral-300 bg-white px-4 py-2 text-sm focus:border-[#c8102e] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded bg-[#c8102e] px-5 py-2 text-sm font-semibold text-white hover:bg-[#9e0c24]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded border border-neutral-300 bg-white px-3 py-2 text-neutral-600"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
            {suggestions.length > 0 && (
              <div className="mt-2 rounded border border-neutral-200 bg-white shadow-lg divide-y divide-neutral-100">
                {suggestions.map((s) => (
                  <Link
                    key={s._id}
                    href={`/news/${s.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between px-4 py-2 text-sm hover:bg-neutral-50"
                  >
                    <span className="font-medium text-neutral-900 line-clamp-1">{s.title}</span>
                    {s.category?.name && (
                      <span className="ml-3 shrink-0 text-xs font-bold uppercase text-[#c8102e]">
                        {s.category.name}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Slide-out Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 right-0 z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-4">
              <span className="font-serif text-lg font-black text-[#c8102e]">
                {settings.siteName}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-1 text-neutral-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-neutral-100 px-4 py-2 text-sm font-semibold">
              <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3">
                Home <ChevronRight className="h-4 w-4 text-neutral-400" />
              </Link>
              <Link href="/latest" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3">
                Latest News <ChevronRight className="h-4 w-4 text-neutral-400" />
              </Link>
              <Link href="/breaking" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3 text-[#c8102e]">
                Breaking News <ChevronRight className="h-4 w-4" />
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-3"
                >
                  {translateCategory(cat.name, cat.slug, lang)} <ChevronRight className="h-4 w-4 text-neutral-400" />
                </Link>
              ))}
              <Link href="/photo-gallery" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3">
                Photo Gallery <ChevronRight className="h-4 w-4 text-neutral-400" />
              </Link>
              <Link href="/video-gallery" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3">
                Video Gallery <ChevronRight className="h-4 w-4 text-neutral-400" />
              </Link>
              <Link href="/about" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3">
                About Us <ChevronRight className="h-4 w-4 text-neutral-400" />
              </Link>
              <Link href="/contact" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3">
                Contact Us <ChevronRight className="h-4 w-4 text-neutral-400" />
              </Link>
              <Link href="/advertise" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-3">
                Advertise With Us <ChevronRight className="h-4 w-4 text-neutral-400" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
