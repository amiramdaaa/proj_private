import type { Metadata } from 'next';
import Detector from '@/components/Detector';
import ChatWidget from '@/components/ChatWidget';
import JsonLd from '@/components/JsonLd';
import LeafVeins from '@/components/LeafVeins';
import Link from 'next/link';
import { PLANT_DISEASES } from '@/lib/diseases';
import { getHeroImagePath } from '@/lib/hero';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} | ${SITE.title}` },
  alternates: { canonical: '/diagnose' },
};

const FAQ = [
  {
    q: 'تشخیص بیماری گیاه از روی عکس چقدر دقیق است؟',
    a: 'نتیجه یک تخمین بر پایه‌ی الگوی لکه‌ها و رنگ برگ است. هرچه عکس واضح‌تر و نزدیک‌تر باشد، نتیجه قابل‌اعتمادتر است. برای تصمیم‌های مهم، با گیاه‌پزشک مشورت کنید.',
  },
  {
    q: 'چه عکسی بگیرم تا بهترین نتیجه را بگیرم؟',
    a: 'یک برگ بیمار را در نور طبیعی و روی پس‌زمینه‌ی ساده عکس بگیرید. لکه‌ها باید واضح و عکس بدون لرزش باشد.',
  },
  {
    q: 'چرا باید نام گیاه را انتخاب کنم؟',
    a: 'یک بیماری روی گیاهان مختلف شکل متفاوتی دارد. با دانستن نوع گیاه، بیماری‌های محتمل محدود می‌شود و نتیجه دقیق‌تر می‌شود.',
  },
  {
    q: 'آیا عکس من ذخیره می‌شود؟',
    a: 'عکس فقط برای تشخیص همین برگ استفاده می‌شود. سیاست نگهداری عکس‌ها را در صفحه‌ی حریم خصوصی اعلام خواهیم کرد.',
  },
];

const SPARKLE = 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z';
const CAMERA = 'M4 8h3l1.5-2h7L17 8h3v11H4V8Zm8 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z';

export default function HomePage() {
  const heroImg = getHeroImagePath();
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: SITE.name,
          url: SITE.url,
          description: SITE.description,
          applicationCategory: 'LifestyleApplication',
          operatingSystem: 'Web',
          inLanguage: 'fa-IR',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'IRR' },
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }}
      />

      <section className="hero" aria-labelledby="hero-title">
        {heroImg ? (
          <>
            <img className="hero-photo" src={heroImg} alt="" fetchPriority="high" />
            <div className="hero-overlay" aria-hidden="true" />
          </>
        ) : (
          <LeafVeins />
        )}
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <span className="pill">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                <path d={SPARKLE} />
              </svg>
              تشخیص آنلاین، بدون نیاز به نصب برنامه
            </span>
            <h1 id="hero-title">تشخیص بیماری گیاه با عکس</h1>
            <p className="kicker">نتیجه‌ی آنلاین در چند ثانیه</p>
            <p className="lead">
              عکس برگ را بارگذاری کنید، نام گیاه را انتخاب کنید و نوع بیماری را ببینید.
            </p>
            <a className="btn green" href="#detector">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true">
                <path d={CAMERA} />
              </svg>
              تشخیص آنلاین بیماری گیاه
            </a>
          </div>
        </div>
      </section>

      <div className="tool">
        <div className="wrap">
          <Detector />
        </div>
      </div>

      <section className="section" id="diseases" aria-labelledby="diseases-title">
        <div className="wrap">
          <h2 id="diseases-title">بیماری‌هایی که تشخیص می‌دهیم</h2>
          <p className="lead">
            برای هر گیاه روی کارت آن بزنید تا فهرست بیماری‌هایش را ببینید. مدل‌های تشخیص همیشه در حال
            به‌روزرسانی و بهبود هستند و گیاهان و بیماری‌های بیشتری به‌مرور اضافه می‌شود.
          </p>
          <div className="disease-grid">
            {PLANT_DISEASES.map((d) => (
              <Link className="card plant-card" key={d.slug} href={`/diseases/${d.slug}`}>
                <h3>{d.plant}</h3>
                <span className="plant-count">{d.diseases.length.toLocaleString('fa-IR')} بیماری</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt" aria-labelledby="how">
        <div className="wrap">
          <h2 id="how">تشخیص چطور انجام می‌شود؟</h2>
          <ol className="steps">
            <li className="card">
              <h3>عکس برگ را بگیرید</h3>
              <p>برگی که لکه یا تغییر رنگ دارد را در نور طبیعی و از نزدیک عکس بگیرید.</p>
            </li>
            <li className="card">
              <h3>نام گیاه را انتخاب کنید</h3>
              <p>از میان گیاهان فهرست‌شده، گیاه خودتان را بزنید تا بیماری‌های محتمل محدود شوند.</p>
            </li>
            <li className="card">
              <h3>نوع بیماری را ببینید</h3>
              <p>نام بیماری احتمالی و میزان اطمینان نتیجه را یک‌جا می‌بینید.</p>
            </li>
          </ol>
        </div>
      </section>



      <section className="section" id="faq" aria-labelledby="faq-title">
        <div className="wrap narrow">
          <h2 id="faq-title">سؤالات متداول</h2>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <ChatWidget />
    </>
  );
}
