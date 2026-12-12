import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Editorial Policy',
  description: 'Editorial standards, fact-checking, corrections, and journalistic ethics at Amar Vardan Magazine.',
};

export default function EditorialPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="border-b-2 border-[#c8102e] pb-3 font-serif text-3xl font-black text-neutral-950">
        Editorial Policy
      </h1>
      <div className="editorial-prose mt-6">
        <h2>Accuracy &amp; Verification</h2>
        <p>
          Amar Vardan Magazine strives for factual accuracy in every report. Reporters and editors
          verify claims with primary sources, official records, or named witnesses before
          publication.
        </p>
        <h2>Corrections &amp; Clarifications</h2>
        <p>
          When a factual error is identified, we correct the article promptly and note significant
          updates transparently. Readers may report corrections to{' '}
          <a href="mailto:amarvardanmagazine@gmail.com">amarvardanmagazine@gmail.com</a>.
        </p>
        <h2>Editorial Independence &amp; Sponsored Content</h2>
        <p>
          News coverage is independent of commercial or advertising relationships. Any sponsored
          feature or advertisement is clearly labeled to distinguish it from editorial journalism.
        </p>
      </div>
    </div>
  );
}
