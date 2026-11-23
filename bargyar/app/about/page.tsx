import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY } from '@/lib/company';
import { SITE } from '@/lib/site';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = {
  title: 'درباره ما',
  description: `${COMPANY.legalName}؛ ${COMPANY.tagline}.`,
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: 'درباره ما',
          url: `${SITE.url}/about`,
          inLanguage: 'fa-IR',
        }}
      />
      <section className="page-head">
        <div className="wrap">
          <nav aria-label="مسیر صفحه" className="crumbs">
            <Link href="/">خانه</Link> / <span aria-current="page">درباره ما</span>
          </nav>
          <h1>درباره {COMPANY.legalName}</h1>
          <p className="lead">{COMPANY.tagline}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap about-grid">
          <div>
            {COMPANY.about.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <aside className="card facts" aria-label="اطلاعات شرکت">
            <dl>
              <dt>نام شرکت</dt>
              <dd>{COMPANY.legalName}</dd>
              <dt>سال تأسیس</dt>
              <dd>{COMPANY.founded}</dd>
              {COMPANY.mission && (
                <>
                  <dt>مأموریت</dt>
                  <dd>{COMPANY.mission}</dd>
                </>
              )}
            </dl>
          </aside>
        </div>
      </section>

      <section className="section alt" aria-labelledby="values">
        <div className="wrap">
          <h2 id="values">برای چه چیزهایی ایستاده‌ایم</h2>
          <ul className="value-grid">
            {COMPANY.values.map((v) => (
              <li key={v.title} className="card">
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap narrow center">
          <h2>سؤالی دارید؟</h2>
          <p>با ما در تماس باشید؛ خوشحال می‌شویم کمک کنیم.</p>
          <Link className="btn" href="/contact">
            تماس با ما
          </Link>
        </div>
      </section>
    </>
  );
}
