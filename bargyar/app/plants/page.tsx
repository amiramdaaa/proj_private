import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { PLANTS } from '@/lib/plants';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'فهرست گیاهان و بیماری‌های رایج آن‌ها',
  description: 'بیماری‌های قابل تشخیص برگ گوجه‌فرنگی، سیب‌زمینی، خیار، بادمجان، برنج و نیشکر را ببینید.',
  alternates: { canonical: '/plants' },
};

export default function PlantsPage() {
  return (
    <div className="wrap section">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'خانه', item: SITE.url },
            { '@type': 'ListItem', position: 2, name: 'گیاهان', item: `${SITE.url}/plants` },
          ],
        }}
      />
      <nav aria-label="مسیر صفحه" className="crumbs">
        <Link href="/">خانه</Link> / <span aria-current="page">گیاهان</span>
      </nav>
      <h1>گیاهان و بیماری‌های رایج آن‌ها</h1>
      <ul className="plant-links">
        {PLANTS.map((p) => (
          <li key={p.slug}>
            <Link href={`/plants/${p.slug}`}>
              <strong>{p.name}</strong>
              <span className="count">
                {p.diseases.length.toLocaleString('fa-IR')} بیماری قابل تشخیص
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
