import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for Amar Vardan Magazine regarding data collection, cookies, and reader rights.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="border-b-2 border-[#c8102e] pb-3 font-serif text-3xl font-black text-neutral-950">
        Privacy Policy
      </h1>
      <div className="editorial-prose mt-6">
        <p>
          Amar Vardan Magazine respects your privacy. This policy explains how we handle information
          collected through our website, newsletter subscriptions, and contact forms.
        </p>
        <h2>Information We Collect</h2>
        <p>
          When you subscribe to our newsletter or submit a contact inquiry, we collect the name,
          email address, and message details you voluntarily provide.
        </p>
        <h2>Cookies &amp; Analytics</h2>
        <p>
          We may use essential session cookies for administrative security and aggregate analytics
          to understand readership trends and improve site performance.
        </p>
        <h2>Contact</h2>
        <p>
          For privacy questions or data removal requests, email{' '}
          <a href="mailto:amarvardanmagazine@gmail.com">amarvardanmagazine@gmail.com</a>.
        </p>
      </div>
    </div>
  );
}
