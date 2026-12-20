import type { Metadata } from 'next';
import { CmsInfoPageView } from '@/components/public/CmsInfoPageView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'संपादकीय नीति | Editorial Policy',
  description: 'Editorial standards, fact-checking, corrections, and journalistic independence at Amar Vardan Magazine.',
};

export default async function EditorialPolicyPage() {
  return <CmsInfoPageView pageKey="editorial-policy" />;
}
