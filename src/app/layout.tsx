import type { Metadata } from 'next';
import { Inter, Merriweather } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { StoreProvider } from '@/store/StoreProvider';
import { env } from '@/lib/env';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const merriweather = Merriweather({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  variable: '--font-merriweather',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(env.SITE_URL),
  title: {
    default: 'Amar Vardan Magazine | Latest News, National Affairs & Editorial',
    template: '%s | Amar Vardan Magazine',
  },
  description:
    'Read breaking news, national and international headlines, politics, business, technology, sports, and in-depth editorial stories on Amar Vardan Magazine.',
  icons: {
    icon: '/images/amar-vardan-logo.jpg',
    shortcut: '/images/amar-vardan-logo.jpg',
    apple: '/images/amar-vardan-logo.jpg',
  },
  alternates: {
    types: {
      'application/rss+xml': `${env.SITE_URL}/rss.xml`,
    },
  },
  verification: env.GSC_VERIFICATION ? { google: env.GSC_VERIFICATION } : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${merriweather.variable}`}>
      <body className="min-h-screen bg-white text-neutral-900 antialiased">
        {env.GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${env.GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${env.GA_MEASUREMENT_ID}');`}
            </Script>
          </>
        )}
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
