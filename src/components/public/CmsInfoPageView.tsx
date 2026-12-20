import Link from 'next/link';
import { cookies } from 'next/headers';
import { getOrCreateSettings } from '@/lib/settings';
import { resolveCmsPage, type CmsPageKey } from '@/lib/cmsPages';
import { Mail, Phone, MapPin } from 'lucide-react';

export async function CmsInfoPageView({
  pageKey,
  showOfficeDetails = false,
}: {
  pageKey: CmsPageKey;
  showOfficeDetails?: boolean;
}) {
  const [settings, cookieStore] = await Promise.all([getOrCreateSettings(), cookies()]);
  const lang = cookieStore.get('av_lang')?.value === 'en' ? 'en' : 'hi';
  const page = resolveCmsPage(settings?.cmsPages, pageKey);

  if (!page.enabled) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-serif text-2xl font-bold text-neutral-900">
          {lang === 'hi' ? 'यह पृष्ठ अभी उपलब्ध नहीं है' : 'Page Currently Unavailable'}
        </h1>
        <Link
          href="/"
          className="mt-4 inline-block rounded bg-[#c8102e] px-4 py-2 text-xs font-bold text-white"
        >
          {lang === 'hi' ? 'होमपेज पर जाएँ' : 'Back to Home'}
        </Link>
      </div>
    );
  }

  const localeData = lang === 'hi' ? page.hi : page.en;
  const paragraphs = localeData.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="border-b-2 border-[#c8102e] pb-4">
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-neutral-950">
          {localeData.title}
        </h1>
        {localeData.subtitle && (
          <p className="mt-2 text-base text-neutral-600">{localeData.subtitle}</p>
        )}
      </div>

      <div className="editorial-prose mt-6 space-y-5">
        {paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      {showOfficeDetails && (
        <div className="mt-8 rounded border border-neutral-200 bg-neutral-50 p-6">
          <h2 className="font-serif text-xl font-bold text-neutral-900">
            {lang === 'hi' ? 'संपादकीय एवं कार्यालय विवरण' : 'Editorial & Office Details'}
          </h2>
          <div className="mt-4 space-y-3 text-sm text-neutral-700">
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c8102e]" />
              <span>{settings.contact.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#c8102e]" />
              <a
                href={`tel:${settings.contact.phone.replace(/[^0-9+]/g, '')}`}
                className="font-semibold hover:text-[#c8102e]"
              >
                {settings.contact.phone}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#c8102e]" />
              <a
                href={`mailto:${settings.contact.email}`}
                className="font-semibold hover:text-[#c8102e]"
              >
                {settings.contact.email}
              </a>
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="rounded bg-[#c8102e] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#9e0c24]"
            >
              {lang === 'hi' ? 'न्यूज़रूम से संपर्क करें' : 'Contact Newsroom'}
            </Link>
            <Link
              href="/editorial-policy"
              className="rounded border border-neutral-300 bg-white px-4 py-2 text-xs font-bold uppercase text-neutral-800 hover:border-[#c8102e]"
            >
              {lang === 'hi' ? 'संपादकीय नीति पढ़ें' : 'Read Editorial Policy'}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
