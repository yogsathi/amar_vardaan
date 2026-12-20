import type { Metadata } from 'next';
import { CmsInfoPageView } from '@/components/public/CmsInfoPageView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'नियम व शर्तें | Terms & Conditions',
  description: 'Terms and Conditions for Amar Vardan Magazine.',
};

export default async function TermsPage() {
  return <CmsInfoPageView pageKey="terms" />;
}
