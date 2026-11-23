import type { Metadata } from 'next';
import Link from 'next/link';
import ContactInfo from '@/components/ContactInfo';
import JsonLd from '@/components/JsonLd';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'تماس با ما',
  description: 'شماره تلفن، ایمیل، آدرس و ساعت کاری برای ارتباط با تیم پشتیبانی.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: 'تماس با ما',
          url: `${SITE.url}/contact`,
          inLanguage: 'fa-IR',
        }}
      />
      <section className="page-head">
        <div className="wrap">
          <nav aria-label="مسیر صفحه" className="crumbs">
            <Link href="/">خانه</Link> / <span aria-current="page">تماس با ما</span>
          </nav>
          <h1>تماس با ما</h1>
          <p className="lead">برای پرسش، پیشنهاد یا همکاری از یکی از راه‌های زیر با ما در ارتباط باشید.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <ContactInfo />
        </div>
      </section>
    </>
  );
}
