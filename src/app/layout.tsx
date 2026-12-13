import type { Metadata } from 'next';
import Script from 'next/script';
import {
  Inter,
  Merriweather,
  Noto_Sans_Devanagari,
  Noto_Serif_Gujarati,
  Playfair_Display,
} from 'next/font/google';
import './globals.css';
import { getSiteSettings } from '@/lib/articles-repo';
import { PageTracker } from '@/components/PageTracker';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const merriweather = Merriweather({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-serif',
  display: 'swap',
});

const notoGujarati = Noto_Serif_Gujarati({
  subsets: ['gujarati'],
  weight: ['400', '600', '700'],
  variable: '--font-gujarati',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '600', '700'],
  variable: '--font-devanagari',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `${settings.siteName} — ${settings.tagline}`,
      template: `%s | ${settings.siteName}`,
    },
    description:
      'Authoritative daily news, archives, and educational explainers across National, World, Business, Tech, and Opinion in English, Gujarati, and Hindi.',
    openGraph: {
      type: 'website',
      siteName: settings.siteName,
      title: `${settings.siteName} — ${settings.tagline}`,
      description:
        'Trusted news journalism, public knowledge explainers, and searchable article archives.',
    },
    alternates: {
      canonical: '/',
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const validAdClient =
    settings.adsenseEnabled &&
    settings.adsenseClientId &&
    /^ca-pub-\d{10,}$/.test(settings.adsenseClientId.trim()) &&
    !settings.adsenseClientId.includes('0000000000');

  const validGaId =
    settings.gaMeasurementId && /^G-[A-Z0-9]{6,}$/i.test(settings.gaMeasurementId.trim())
      ? settings.gaMeasurementId.trim()
      : '';

  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${merriweather.variable} ${notoGujarati.variable} ${notoDevanagari.variable}`}
    >
      <body className="min-h-screen bg-[var(--paper-bg)] text-[var(--ink-primary)]">
        {validAdClient ? (
          <Script
            id="adsense-script"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${settings.adsenseClientId.trim()}`}
            crossOrigin="anonymous"
          />
        ) : null}
        {validGaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${validGaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${validGaId}');`}
            </Script>
          </>
        ) : null}
        <PageTracker />
        {children}
      </body>
    </html>
  );
}
