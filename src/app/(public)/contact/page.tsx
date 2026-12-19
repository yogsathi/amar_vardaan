import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getOrCreateSettings } from '@/lib/settings';
import { ContactForm } from '@/components/public/ContactForm';
import { Mail, Phone, MapPin } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'संपर्क करें | Contact Us',
  description:
    'Contact Amar Vardan Magazine newsroom in Lucknow, Uttar Pradesh for editorial inquiries, news tips, corrections, or advertising.',
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const [settings, cookieStore, params] = await Promise.all([
    getOrCreateSettings(),
    cookies(),
    searchParams,
  ]);
  const lang = cookieStore.get('av_lang')?.value === 'en' ? 'en' : 'hi';
  const defaultSubject = params?.subject || '';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="border-b-2 border-[#c8102e] pb-4">
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-neutral-950">
          {lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          {lang === 'hi'
            ? 'हमारे संपादकीय डेस्क, पाठक सहायता या विज्ञापन टीम से सीधे संपर्क करें।'
            : 'Reach our editorial desk, reader support, or advertising team directly.'}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded border border-neutral-200 bg-white p-6">
          <h2 className="font-serif text-xl font-bold text-neutral-900 mb-4">
            {lang === 'hi' ? 'संदेश भेजें' : 'Send a Message'}
          </h2>
          <ContactForm defaultSubject={defaultSubject} />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded border border-neutral-200 bg-neutral-50 p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-neutral-900">
              {lang === 'hi' ? 'कार्यालय का पता' : 'Office Address'}
            </h2>
            <div className="space-y-3 text-sm text-neutral-700">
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
          </div>

          <div className="overflow-hidden rounded border border-neutral-200 bg-neutral-100">
            <iframe
              title="Amar Vardan Magazine Office Location"
              src={settings.contact.mapEmbedUrl}
              className="h-64 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
