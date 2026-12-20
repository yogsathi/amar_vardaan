import type { Metadata } from 'next';
import { CmsInfoPageView } from '@/components/public/CmsInfoPageView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'अस्वीकरण | Disclaimer',
  description: 'Disclaimer for Amar Vardan Magazine.',
};

export default async function DisclaimerPage() {
  return <CmsInfoPageView pageKey="disclaimer" />;
}
