import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Vazirmatn } from 'next/font/google';
import { SITE } from '@/lib/site';
import { COMPANY } from '@/lib/company';
import JsonLd from '@/components/JsonLd';
import Logo from '@/components/Logo';
import { getLogoPath } from '@/lib/logo';
import './globals.css';

const vazir = Vazirmatn({
  subsets: ['arabic', 'latin'],
  display: 'swap',
  variable: '--font-vazir',
});

const LOGO = getLogoPath();

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | ${SITE.title}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    'تشخیص بیماری گیاه',
    'بیماری برگ گیاه',
    'تشخیص بیماری با عکس',
    'نوع بیماری برگ',
    'لکه روی برگ',
    'سلامت گیاه',
  ],
  alternates: { canonical: '/' },
  icons: { icon: LOGO, apple: LOGO },
  openGraph: {
    type: 'website',
    locale: SITE.locale,
    url: '/',
    siteName: SITE.name,
    title: `${SITE.name} | ${SITE.title}`,
    description: SITE.description,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: SITE.title }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} | ${SITE.title}`,
    description: SITE.description,
    images: ['/og.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  // verification: { google: 'کد گوگل سرچ کنسول' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#14342B',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const main = COMPANY.phones[0];
  return (
    <html lang="fa" dir="rtl" className={vazir.variable}>
      <body>
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebSite',
                name: SITE.name,
                url: SITE.url,
                inLanguage: 'fa-IR',
              },
              {
                '@type': 'Organization',
                name: COMPANY.legalName,
                url: SITE.url,
                logo: `${SITE.url}${LOGO}`,
                email: COMPANY.email,
                telephone: main.href,
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: COMPANY.address.street,
                  addressLocality: COMPANY.address.city,
                  addressRegion: COMPANY.address.region,
                  addressCountry: 'IR',
                },
                contactPoint: COMPANY.phones.map((p) => ({
                  '@type': 'ContactPoint',
                  telephone: p.href,
                  contactType: 'customer service',
                  availableLanguage: 'fa',
                })),
              },
            ],
          }}
        />
        <a className="skip" href="#main">
          پرش به محتوای اصلی
        </a>
        <header className="site-header">
          <div className="wrap bar">
            <Logo />
            <nav aria-label="منوی اصلی">
              <Link href="/#detector">تشخیص بیماری</Link>
              <Link href="/about">درباره ما</Link>
              <Link href="/contact" className="nav-cta">
                تماس با ما
              </Link>
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="wrap foot-grid">
            <div>
              <Logo onDark />
              <p className="foot-blurb">{COMPANY.tagline}</p>
            </div>
            <nav aria-label="پیوندهای پایین صفحه">
              <h2>دسترسی سریع</h2>
              <Link href="/">خانه</Link>
              <Link href="/about">درباره ما</Link>
              <Link href="/contact">تماس با ما</Link>
            </nav>
            <div>
              <h2>تماس</h2>
              {COMPANY.phones.map((p) => (
                <a key={p.href} href={`tel:${p.href}`} dir="ltr" className="ltr-text">
                  {p.display}
                </a>
              ))}
              <a href={`mailto:${COMPANY.email}`} dir="ltr" className="ltr-text">
                {COMPANY.email}
              </a>
              <address>{COMPANY.address.full}</address>
            </div>
          </div>
          <div className="wrap legal">
            <p>
              {SITE.name} فقط یک راهنمای اولیه است و جای نظر کارشناس کشاورزی یا گیاه‌پزشک را نمی‌گیرد.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
