import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import { PLANTS, getPlant } from '@/lib/plants';
import { SITE } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PLANTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const plant = getPlant(slug);
  if (!plant) return {};
  const title = `بیماری‌های رایج ${plant.name} و نشانه‌های آن‌ها روی برگ`;
  return {
    title,
    description: `${plant.summary} با عکس برگ ${plant.name}، بیماری آن را تشخیص دهید.`,
    alternates: { canonical: `/plants/${plant.slug}` },
    openGraph: { type: 'article', url: `/plants/${plant.slug}`, title },
  };
}

export default async function PlantPage({ params }: Props) {
  const { slug } = await params;
  const plant = getPlant(slug);
  if (!plant) notFound();

  return (
    <article className="wrap narrow section">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'خانه', item: SITE.url },
            { '@type': 'ListItem', position: 2, name: 'گیاهان', item: `${SITE.url}/plants` },
            {
              '@type': 'ListItem',
              position: 3,
              name: plant.name,
              item: `${SITE.url}/plants/${plant.slug}`,
            },
          ],
        }}
      />
      <nav aria-label="مسیر صفحه" className="crumbs">
        <Link href="/">خانه</Link> / <Link href="/plants">گیاهان</Link> /{' '}
        <span aria-current="page">{plant.name}</span>
      </nav>
      <h1>بیماری‌های رایج {plant.name}</h1>
      <p className="latin" lang="en" dir="ltr">
        {plant.latin}
      </p>
      <p>{plant.summary}</p>
      <h2>بیماری‌هایی که سایت برای {plant.name} تشخیص می‌دهد</h2>
      <ul className="disease-list">
        {plant.diseases.map((d) => (
          <li key={d.name} className="card">
            <h3>{d.name}</h3>
            <p>{d.description}</p>
          </li>
        ))}
      </ul>
      <p>
        <Link className="btn" href="/#detector">
          تشخیص بیماری برگ {plant.name}
        </Link>
      </p>
    </article>
  );
}
