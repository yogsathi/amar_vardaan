import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description: 'Editorial and general disclaimer for Amar Vardan Magazine.',
};

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="border-b-2 border-[#c8102e] pb-3 font-serif text-3xl font-black text-neutral-950">
        Disclaimer
      </h1>
      <div className="editorial-prose mt-6">
        <p>
          Information published on Amar Vardan Magazine is provided for general news and
          informational purposes. Opinions expressed in signed columns or guest commentaries belong
          to their respective authors and do not necessarily reflect the official position of Amar
          Vardan Magazine.
        </p>
        <p>
          External links are provided for reference; Amar Vardan Magazine is not responsible for the
          content or privacy practices of third-party websites.
        </p>
      </div>
    </div>
  );
}
