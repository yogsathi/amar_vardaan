'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { setLang } from '@/store/uiSlice';
import { translateCategory } from '@/lib/i18n';
import { AdSlot } from './AdSlot';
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
  ArrowLeft,
  User,
  Newspaper,
  PlaySquare,
  Crown,
  Camera,
  Plus,
  Minus,
  Sun,
  Moon,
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
  const pathname = usePathname();
  const dispatch = useDispatch();
  const lang = useSelector((state: RootState) => state.ui.lang);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<{ name: string; role: string } | null>(null);
  const [cityName, setCityName] = useState('Lucknow');
  const [tempC, setTempC] = useState<string | null>(null);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedState, setSelectedState] = useState('Uttar Pradesh');
  const [citySearch, setCitySearch] = useState('');
  const [followedCats, setFollowedCats] = useState<string[]>([]);
  const [liveHashtags, setLiveHashtags] = useState<{ title: string; url: string }[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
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
    try {
      const savedTheme = localStorage.getItem('av_theme');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setTheme(savedTheme);
        document.documentElement.classList.toggle('dark', savedTheme === 'dark');
      }
    } catch {
      // ignore
    }
    try {
      const savedFollows = localStorage.getItem('av_followed_cats');
      if (savedFollows) {
        const arr = JSON.parse(savedFollows);
        if (Array.isArray(arr)) setFollowedCats(arr);
      }
    } catch {
      // ignore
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

    fetch(`/api/news/live-headlines?lang=${lang}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && Array.isArray(d.data?.headlines)) {
          setLiveHashtags(d.data.headlines.slice(0, 8));
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, lang]);

  const toggleFollowCategory = (slug: string) => {
    setFollowedCats((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      if (typeof window !== 'undefined') {
        localStorage.setItem('av_followed_cats', JSON.stringify(next));
        document.cookie = `av_followed_cats=${encodeURIComponent(next.join(','))}; path=/; max-age=31536000; SameSite=Lax`;
      }
      router.refresh();
      return next;
    });
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        localStorage.setItem('av_theme', next);
        document.documentElement.classList.toggle('dark', next === 'dark');
      }
      return next;
    });
  };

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
        {/* 1. Spacious White Masthead: Logo Left, Admin Header Ad/Ticker Space Center, Small Social Icons Top-Right */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:py-5">
          <Link href="/" className="flex items-center shrink-0 group">
            {settings.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logoUrl}
                alt={settings.siteName}
                className="av-theme-logo h-11 sm:h-13 md:h-14 w-auto object-contain transition-all"
              />
            ) : (
              <span className="font-serif text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950 leading-none">
                {settings.siteName}
              </span>
            )}
          </Link>

          {/* Admin-Managed Header Ad & Small Ticker Space */}
          <div className="hidden md:flex flex-1 items-center justify-center gap-3 px-4 min-w-0">
            {settings.customAnnouncement && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-[#c8102e] truncate max-w-xs">
                {settings.customAnnouncement}
              </span>
            )}
            <div className="max-w-2xl w-full flex justify-center">
              <AdSlot placement="header" compact />
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={settings.socialLinks?.youtube || 'https://youtube.com'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              title="YouTube"
              className="flex h-7 w-7 items-center justify-center rounded border border-neutral-300 bg-white text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e] transition-colors"
            >
              <Youtube className="h-3.5 w-3.5" />
            </a>
            <a
              href={settings.socialLinks?.facebook || 'https://facebook.com'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="flex h-7 w-7 items-center justify-center rounded border border-neutral-300 bg-white text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e] transition-colors"
            >
              <Facebook className="h-3.5 w-3.5" />
            </a>
            <a
              href={settings.socialLinks?.x || 'https://x.com'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              title="X"
              className="flex h-7 w-7 items-center justify-center rounded border border-neutral-300 bg-white text-xs font-black text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e] transition-colors"
            >
              𝕏
            </a>
            <a
              href={settings.socialLinks?.instagram || 'https://instagram.com'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="flex h-7 w-7 items-center justify-center rounded border border-neutral-300 bg-white text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e] transition-colors"
            >
              <Instagram className="h-3.5 w-3.5" />
            </a>
            <a
              href={settings.socialLinks?.linkedin || 'https://linkedin.com'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="hidden sm:flex h-7 w-7 items-center justify-center rounded border border-neutral-300 bg-white text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e] transition-colors"
            >
              <Linkedin className="h-3.5 w-3.5" />
            </a>
            <Link
              href="/rss.xml"
              aria-label="RSS Feed"
              title="RSS Feed"
              className="hidden sm:flex h-7 w-7 items-center justify-center rounded border border-neutral-300 bg-white text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e] transition-colors"
            >
              <Rss className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              className="flex h-7 w-7 items-center justify-center rounded border border-neutral-300 bg-white text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e] transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 2. Dark Charcoal Sticky Navigation Bar (Amar Ujala-style) */}
      <nav
        aria-label="Primary Categories"
        className="sticky top-0 z-40 bg-[#1f2328] text-white shadow-sm"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 gap-2">
          <div className="flex min-w-0 flex-1 items-center overflow-x-auto no-scrollbar gap-3.5 sm:gap-4 text-[13px] font-semibold">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="shrink-0 py-2.5 pr-1 text-neutral-200 hover:text-white"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              href="/"
              className="shrink-0 bg-[#c8102e] px-3.5 py-2.5 text-[13px] font-bold text-white hover:bg-[#a90d26] transition-colors"
            >
              {lang === 'hi' ? 'होम' : 'Home'}
            </Link>

            <Link
              href="/"
              title="अमर वरदान"
              className="shrink-0 inline-flex h-7 w-7 items-center justify-center rounded bg-[#c8102e] text-base font-black text-white shadow-2xs hover:bg-[#a90d26] transition-colors"
            >
              अ
            </Link>

            {categories.slice(0, 4).map((cat) => (
              <Link
                key={cat._id}
                href={`/category/${cat.slug}`}
                className="shrink-0 py-2.5 text-neutral-200 hover:text-white transition-colors"
              >
                {translateCategory(cat.name, cat.slug, lang)}
              </Link>
            ))}
            <Link
              href="/breaking"
              className="shrink-0 inline-flex items-center gap-1 py-2.5 text-white font-bold hover:text-amber-300"
            >
              <Tv className="h-3.5 w-3.5 text-[#ff4d67]" />
              <span>{lang === 'hi' ? 'लाइव' : 'LIVE'}</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="shrink-0 py-2.5 text-neutral-200 hover:text-white font-semibold"
            >
              {lang === 'hi' ? 'More •••' : 'More •••'}
            </button>
          </div>

          <div className="hidden md:flex items-center shrink-0 border-l border-white/15 pl-3 gap-2.5">
            <button
              type="button"
              onClick={() => setLocationOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 py-2.5 px-1.5 text-xs font-semibold text-neutral-200 hover:text-white"
              title={lang === 'hi' ? 'मेरा शहर चुनें' : 'Select My City'}
            >
              <MapPin className="h-3.5 w-3.5 text-[#ff4d67] shrink-0" />
              <span className="max-w-[90px] truncate">
                {cityName || (lang === 'hi' ? 'मेरा शहर' : 'My City')}
              </span>
              {tempC && (
                <span className="hidden sm:inline-flex items-center gap-0.5 text-[11px] text-amber-300 font-bold">
                  <CloudSun className="h-3 w-3" />
                  {tempC}
                </span>
              )}
              <ChevronDown className="h-3 w-3 text-neutral-400" />
            </button>

            {settings.showSearch && (
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                className="border-l border-white/15 pl-2.5 py-2.5 text-neutral-200 hover:text-white"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* 3. "#" Trending Hashtag Sub-bar (Live Top News + In The News, hidden on /epaper) */}
      {!pathname?.startsWith('/epaper') && (liveHashtags.length > 0 || inTheNews.length > 0) && (
        <div className="border-b border-neutral-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center gap-5 overflow-x-auto no-scrollbar px-4 py-2 text-xs">
            <span className="shrink-0 font-black text-neutral-900 text-sm">#</span>
            {liveHashtags.length > 0
              ? liveHashtags.map((item, idx) => (
                  <a
                    key={`lh-${idx}`}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 font-medium text-neutral-700 hover:text-[#c8102e] max-w-[230px] truncate"
                    title={item.title}
                  >
                    {item.title}
                  </a>
                ))
              : inTheNews.map((item) => (
                  <Link
                    key={item._id}
                    href={`/news/${item.slug}`}
                    className="shrink-0 font-medium text-neutral-700 hover:text-[#c8102e] max-w-[220px] truncate"
                  >
                    {item.title}
                  </Link>
                ))}
          </div>
        </div>
      )}

      {/* Right Slide-Out Location Drawer (Amar Ujala-style) */}
      {locationOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setLocationOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 right-0 z-10 flex w-80 max-w-[88vw] flex-col bg-white shadow-2xl">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3.5">
              <span className="text-base font-extrabold text-neutral-950">
                {lang === 'hi' ? 'अपना शहर चुनें' : 'Select Your City'}
              </span>
              <button
                type="button"
                onClick={() => setLocationOpen(false)}
                aria-label="Close location drawer"
                className="p-1 text-neutral-600 hover:text-[#c8102e]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search City + Auto Detect */}
            <div className="border-b border-neutral-200 px-4 py-3 space-y-2.5">
              <div className="relative">
                <input
                  type="text"
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  placeholder={lang === 'hi' ? 'शहर का नाम खोजें...' : 'search by city name...'}
                  className="w-full rounded border border-neutral-300 bg-neutral-50 py-2 pl-3 pr-9 text-sm focus:border-[#c8102e] focus:bg-white focus:outline-none"
                />
                <Search className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-neutral-400" />
              </div>

              <button
                type="button"
                onClick={() => {
                  detectUserLocation();
                  setLocationOpen(false);
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded bg-[#c8102e] py-1.5 text-xs font-bold text-white hover:bg-[#9e0c24]"
              >
                <LocateFixed className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'मेरी वर्तमान लोकेशन चुनें' : 'Detect My Location'}
              </button>
            </div>

            {/* Scrollable Top Cities + States Accordion */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 mb-2">
                  {lang === 'hi' ? 'प्रमुख शहर (Top Cities)' : 'Top Cities'}
                </h3>
                <div className="divide-y divide-neutral-100">
                  {INDIA_LOCATIONS.flatMap((l) => l.cities)
                    .filter((c) =>
                      !citySearch.trim()
                        ? true
                        : c.name.toLowerCase().includes(citySearch.trim().toLowerCase())
                    )
                    .slice(0, 8)
                    .map((c) => {
                      const isCurrent = cityName.toLowerCase() === c.name.toLowerCase();
                      return (
                        <div
                          key={`top-${c.name}`}
                          className="flex items-center justify-between py-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              fetchWeather(c.lat, c.lon, c.name);
                              setLocationOpen(false);
                              router.push(`/search?q=${encodeURIComponent(c.name)}`);
                            }}
                            className="text-sm font-medium text-neutral-800 hover:text-[#c8102e]"
                          >
                            {c.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              fetchWeather(c.lat, c.lon, c.name);
                              setLocationOpen(false);
                              router.push(`/search?q=${encodeURIComponent(c.name)}`);
                            }}
                            className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold transition-colors ${
                              isCurrent
                                ? 'border-[#c8102e] bg-[#c8102e] text-white'
                                : 'border-neutral-300 text-neutral-600 hover:border-[#c8102e] hover:text-[#c8102e]'
                            }`}
                          >
                            {isCurrent
                              ? lang === 'hi'
                                ? 'चयनित'
                                : 'Selected'
                              : lang === 'hi'
                              ? 'Follow'
                              : 'Follow'}
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 mb-2">
                  {lang === 'hi' ? 'राज्य (States)' : 'States'}
                </h3>
                <div className="divide-y divide-neutral-100">
                  {INDIA_LOCATIONS.map((loc) => {
                    const isExpanded = selectedState === loc.state;
                    return (
                      <div key={loc.state} className="py-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedState(isExpanded ? '' : loc.state)
                          }
                          className="flex w-full items-center justify-between text-sm font-semibold text-neutral-900 hover:text-[#c8102e]"
                        >
                          <span>{lang === 'hi' ? loc.stateHi : loc.state}</span>
                          {isExpanded ? (
                            <Minus className="h-4 w-4 text-neutral-500" />
                          ) : (
                            <Plus className="h-4 w-4 text-neutral-500" />
                          )}
                        </button>
                        {isExpanded && (
                          <div className="mt-2 pl-2 flex flex-wrap gap-1.5">
                            {loc.cities.map((c) => (
                              <button
                                key={`st-${c.name}`}
                                type="button"
                                onClick={() => {
                                  fetchWeather(c.lat, c.lon, c.name);
                                  setLocationOpen(false);
                                  router.push(`/search?q=${encodeURIComponent(c.name)}`);
                                }}
                                className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e]"
                              >
                                {c.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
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

      {/* Left Slide-out Navigation Drawer (Amar Ujala-style) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 z-10 flex w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            {/* Top Back Arrow & Login / Signup Row */}
            <div className="border-b border-neutral-200 px-4 pt-3 pb-4">
              <div className="flex items-center justify-between mb-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-1 -ml-1 text-neutral-800 hover:text-[#c8102e]"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="inline-flex items-center rounded border border-neutral-300 bg-neutral-50 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => toggleLang('hi')}
                    className={`rounded px-2 py-0.5 ${
                      lang === 'hi' ? 'bg-[#c8102e] text-white' : 'text-neutral-700'
                    }`}
                  >
                    हिन्दी
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLang('en')}
                    className={`rounded px-2 py-0.5 ${
                      lang === 'en' ? 'bg-[#c8102e] text-white' : 'text-neutral-700'
                    }`}
                  >
                    EN
                  </button>
                </div>
              </div>

              <Link
                href={loggedInUser ? '/dashboard' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 group"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-200 text-neutral-500">
                  <User className="h-6 w-6" />
                </span>
                <div>
                  <span className="block text-sm font-bold text-neutral-900 group-hover:text-[#c8102e]">
                    {loggedInUser
                      ? loggedInUser.name
                      : lang === 'hi'
                      ? 'Login or Signup'
                      : 'Login or Signup'}
                  </span>
                  <span className="block text-[11px] text-neutral-500">
                    {loggedInUser
                      ? lang === 'hi'
                        ? 'डैशबोर्ड खोलें'
                        : 'Open Dashboard'
                      : lang === 'hi'
                      ? 'हमारे साथ जुड़ें / लॉगिन करें'
                      : 'Join With Us / Sign In'}
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-neutral-100 px-4 text-sm">
              {/* Feature Links with Right Icons */}
              <Link
                href="/latest"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-3.5 font-medium text-neutral-800 hover:text-[#c8102e]"
              >
                <span>{lang === 'hi' ? 'अमर वरदान विशेष' : 'Amar Vardan Special'}</span>
                <Crown className="h-4 w-4 text-amber-500" />
              </Link>

              <Link
                href="/epaper"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-3.5 font-medium text-neutral-800 hover:text-[#c8102e]"
              >
                <span>{lang === 'hi' ? 'ई-पेपर' : 'e-Paper'}</span>
                <Newspaper className="h-4 w-4 text-neutral-500" />
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setLocationOpen(true);
                }}
                className="flex w-full items-center justify-between py-3.5 font-medium text-neutral-800 hover:text-[#c8102e]"
              >
                <span>{lang === 'hi' ? 'अपना शहर चुनें' : 'Select Your City'}</span>
                <MapPin className="h-4 w-4 text-neutral-500" />
              </button>

              <Link
                href="/latest"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-3.5 font-medium text-neutral-800 hover:text-[#c8102e]"
              >
                <span>{lang === 'hi' ? 'ताज़ा खबरें' : 'News Brief'}</span>
                <Newspaper className="h-4 w-4 text-neutral-500" />
              </Link>

              <Link
                href="/video-gallery"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-3.5 font-medium text-neutral-800 hover:text-[#c8102e]"
              >
                <span>{lang === 'hi' ? 'शॉर्ट वीडियोज' : 'Short Videos'}</span>
                <PlaySquare className="h-4 w-4 text-neutral-500" />
              </Link>

              <Link
                href="/photo-gallery"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-3.5 font-medium text-neutral-800 hover:text-[#c8102e]"
              >
                <span>{lang === 'hi' ? 'फोटो गैलरी' : 'Photo Gallery'}</span>
                <Camera className="h-4 w-4 text-neutral-500" />
              </Link>

              <Link
                href="/breaking"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-3.5 font-bold text-[#c8102e]"
              >
                <span>{lang === 'hi' ? 'ब्रेकिंग व लाइव टीवी' : 'Breaking & Live TV'}</span>
                <Tv className="h-4 w-4 text-[#c8102e]" />
              </Link>

              {/* Category List with Follow / Following Pill Buttons */}
              {categories.map((cat) => {
                const isFollowed = followedCats.includes(cat.slug);
                return (
                  <div
                    key={cat._id}
                    className="flex items-center justify-between py-3 font-medium text-neutral-800"
                  >
                    <Link
                      href={`/category/${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 hover:text-[#c8102e]"
                    >
                      {translateCategory(cat.name, cat.slug, lang)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFollowCategory(cat.slug)}
                      className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold transition-colors ${
                        isFollowed
                          ? 'border-[#c8102e] bg-[#c8102e] text-white'
                          : 'border-neutral-300 text-neutral-600 hover:border-[#c8102e] hover:text-[#c8102e]'
                      }`}
                    >
                      {isFollowed
                        ? lang === 'hi'
                          ? 'Following ✓'
                          : 'Following ✓'
                        : 'Follow'}
                    </button>
                  </div>
                );
              })}

              {/* Portal Info Links */}
              <div className="py-3 space-y-2 text-xs font-semibold text-neutral-600">
                {settings.showNewsletterBtn && (
                  <Link
                    href="/#newsletter"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full rounded bg-[#c8102e] py-2 text-center font-bold text-white hover:bg-[#9e0c24]"
                  >
                    {lang === 'hi' ? 'सदस्यता लें' : 'Subscribe'}
                  </Link>
                )}
                <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2">
                  <Link href="/about" onClick={() => setMobileOpen(false)} className="hover:text-[#c8102e]">
                    {lang === 'hi' ? 'हमारे बारे में' : 'About Us'}
                  </Link>
                  <Link href="/contact" onClick={() => setMobileOpen(false)} className="hover:text-[#c8102e]">
                    {lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}
                  </Link>
                  <Link href="/advertise" onClick={() => setMobileOpen(false)} className="hover:text-[#c8102e]">
                    {lang === 'hi' ? 'विज्ञापन दें' : 'Advertise'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
