import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and Conditions governing the use of Amar Vardan Magazine.',
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="border-b-2 border-[#c8102e] pb-3 font-serif text-3xl font-black text-neutral-950">
        Terms &amp; Conditions
      </h1>
      <div className="editorial-prose mt-6">
        <p>
          By accessing Amar Vardan Magazine, you agree to use this website for lawful, personal,
          and non-commercial informational purposes unless otherwise authorized in writing.
        </p>
        <h2>Intellectual Property</h2>
        <p>
          All original articles, photographs, graphics, and editorial layouts published on Amar
          Vardan Magazine are protected by applicable copyright laws. Republishing full articles
          without prior permission is prohibited.
        </p>
        <h2>Reader Comments</h2>
        <p>
          Submitted comments are moderated and must not contain defamatory, abusive, or unlawful
          material. We reserve the right to reject or remove comments that violate our standards.
        </p>
      </div>
    </div>
  );
}
