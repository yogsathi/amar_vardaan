import type { Metadata } from 'next';
import { CmsInfoPageView } from '@/components/public/CmsInfoPageView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'हमारे बारे में | About Us',
  description: 'Learn about Amar Vardan Magazine, our editorial mission, and our newsroom in Lucknow, Uttar Pradesh.',
};

export default async function AboutPage() {
  return <CmsInfoPageView pageKey="about" showOfficeDetails />;
}
