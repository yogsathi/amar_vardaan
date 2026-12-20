import type { Metadata } from 'next';
import { CmsInfoPageView } from '@/components/public/CmsInfoPageView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'गोपनीयता नीति | Privacy Policy',
  description: 'Privacy Policy for Amar Vardan Magazine.',
};

export default async function PrivacyPolicyPage() {
  return <CmsInfoPageView pageKey="privacy-policy" />;
}
