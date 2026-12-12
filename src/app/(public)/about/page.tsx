import type { Metadata } from 'next';
import Link from 'next/link';
import { getOrCreateSettings } from '@/lib/settings';
import { Mail, Phone, MapPin } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about Amar Vardan Magazine, our editorial mission, and our newsroom in Lucknow, Uttar Pradesh.',
};

export default async function AboutPage() {
  const settings = await getOrCreateSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="border-b-2 border-[#c8102e] pb-4">
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-neutral-950">
          About {settings.siteName}
        </h1>
        <p className="mt-2 text-base text-neutral-600">{settings.tagline}</p>
      </div>

      <div className="editorial-prose mt-6 space-y-5">
        <p>
          <strong>Amar Vardan Magazine</strong> is an independent digital news and magazine portal
          committed to accurate, timely, and balanced journalism. From national policy and state
          governance to business, technology, education, culture, and sports, our newsroom focuses on
          clear reporting and thoughtful editorial analysis.
        </p>
        <p>
          Headquartered in Lucknow, Uttar Pradesh, Amar Vardan Magazine serves readers across India
          and the diaspora with verified dispatches, long-form features, and multimedia storytelling.
        </p>
      </div>

      <div className="mt-8 rounded border border-neutral-200 bg-neutral-50 p-6">
        <h2 className="font-serif text-xl font-bold text-neutral-900">Editorial &amp; Office Details</h2>
        <div className="mt-4 space-y-3 text-sm text-neutral-700">
          <p className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c8102e]" />
            <span>{settings.contact.address}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 shrink-0 text-[#c8102e]" />
            <a href={`tel:${settings.contact.phone.replace(/[^0-9+]/g, '')}`} className="font-semibold hover:text-[#c8102e]">
              {settings.contact.phone}
            </a>
          </p>
          <p className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 shrink-0 text-[#c8102e]" />
            <a href={`mailto:${settings.contact.email}`} className="font-semibold hover:text-[#c8102e]">
              {settings.contact.email}
            </a>
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="rounded bg-[#c8102e] px-4 py-2 text-xs font-bold uppercase text-white hover:bg-[#9e0c24]"
          >
            Contact Newsroom
          </Link>
          <Link
            href="/editorial-policy"
            className="rounded border border-neutral-300 bg-white px-4 py-2 text-xs font-bold uppercase text-neutral-800 hover:border-[#c8102e]"
          >
            Read Editorial Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
