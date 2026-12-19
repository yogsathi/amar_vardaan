import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getOrCreateSettings } from '@/lib/settings';
import { ContactForm } from '@/components/public/ContactForm';
import { Mail, Phone, MapPin } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'विज्ञापन दें | Advertise With Us',
  description: 'Partner with Amar Vardan Magazine for display advertising, sponsored features, and brand campaigns.',
};

export default async function AdvertisePage() {
  const [settings, cookieStore] = await Promise.all([getOrCreateSettings(), cookies()]);
  const lang = cookieStore.get('av_lang')?.value === 'en' ? 'en' : 'hi';

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="border-b-2 border-[#c8102e] pb-4">
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-neutral-950">
          {lang === 'hi' ? 'हमारे साथ विज्ञापन दें' : 'Advertise With Us'}
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          {lang === 'hi'
            ? 'राष्ट्रीय, व्यापार, तकनीक और क्षेत्रीय संस्करणों में लाखों पाठकों तक अपने ब्रांड को पहुँचाएँ।'
            : 'Reach engaged readers across national, business, technology, and regional editions.'}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded border border-neutral-200 bg-white p-6">
          <h2 className="font-serif text-xl font-bold text-neutral-900 mb-4">
            {lang === 'hi' ? 'विज्ञापन के लिए संपर्क फ़ॉर्म' : 'Advertising Inquiry Form'}
          </h2>
          <ContactForm
            defaultSubject={lang === 'hi' ? 'विज्ञापन के लिए संपर्क' : 'Advertising Inquiry'}
          />
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded border border-neutral-200 p-5">
            <h2 className="font-serif text-lg font-bold text-neutral-900">
              {lang === 'hi' ? 'हेडर व मास्टहेड बैनर' : 'Header & Masthead Banners'}
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              {lang === 'hi'
                ? 'डेस्कटॉप और मोबाइल दोनों संस्करणों में शीर्ष स्थान पर प्रमुख दृश्यता।'
                : 'High-visibility placement across desktop and mobile editions.'}
            </p>
          </div>
          <div className="rounded border border-neutral-200 p-5">
            <h2 className="font-serif text-lg font-bold text-neutral-900">
              {lang === 'hi' ? 'होमपेज व इन-आर्टिकल स्लॉट' : 'Homepage & In-Article Slots'}
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              {lang === 'hi'
                ? 'प्रमुख समाचार अनुभागों और लेख पृष्ठों के बीच प्रभावी विज्ञापन।'
                : 'Contextual placement within high-readership editorial sections and article pages.'}
            </p>
          </div>
          <div className="rounded border border-neutral-200 bg-neutral-50 p-5">
            <h2 className="font-serif text-lg font-bold text-neutral-900">
              {lang === 'hi' ? 'विज्ञापन डेस्क संपर्क' : 'Advertising Desk Contact'}
            </h2>
            <div className="mt-3 space-y-2.5 text-sm text-neutral-700">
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
          </div>
        </div>
      </div>
    </div>
  );
}
