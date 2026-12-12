import type { Metadata } from 'next';
import Link from 'next/link';
import { getOrCreateSettings } from '@/lib/settings';
import { Mail, Phone, MapPin } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Advertise With Us',
  description: 'Partner with Amar Vardan Magazine for display advertising, sponsored features, and brand campaigns.',
};

export default async function AdvertisePage() {
  const settings = await getOrCreateSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="border-b-2 border-[#c8102e] pb-4">
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-neutral-950">
          Advertise With Us
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Reach engaged readers across national, business, technology, and regional editions.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded border border-neutral-200 p-5">
          <h2 className="font-serif text-lg font-bold text-neutral-900">Header &amp; Masthead Banners</h2>
          <p className="mt-1 text-sm text-neutral-600">
            High-visibility placement across desktop and mobile editions.
          </p>
        </div>
        <div className="rounded border border-neutral-200 p-5">
          <h2 className="font-serif text-lg font-bold text-neutral-900">Homepage &amp; In-Article Slots</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Contextual placement within high-readership editorial sections and article pages.
          </p>
        </div>
      </div>

      <div className="mt-8 rounded border border-neutral-200 bg-neutral-50 p-6">
        <h2 className="font-serif text-xl font-bold text-neutral-900">Advertising Desk Contact</h2>
        <div className="mt-4 space-y-2.5 text-sm text-neutral-700">
          <p className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-[#c8102e]" />
            <a href={`mailto:${settings.contact.email}`} className="font-semibold hover:text-[#c8102e]">
              {settings.contact.email}
            </a>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-[#c8102e]" />
            <a href={`tel:${settings.contact.phone.replace(/[^0-9+]/g, '')}`} className="font-semibold hover:text-[#c8102e]">
              {settings.contact.phone}
            </a>
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c8102e]" />
            <span>{settings.contact.address}</span>
          </p>
        </div>
        <Link
          href="/contact"
          className="mt-5 inline-block rounded bg-[#c8102e] px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#9e0c24]"
        >
          Request Media Kit
        </Link>
      </div>
    </div>
  );
}
