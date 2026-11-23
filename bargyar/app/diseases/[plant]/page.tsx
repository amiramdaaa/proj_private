import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PLANT_DISEASES, getPlantDiseases } from '@/lib/diseases';

type Props = { params: Promise<{ plant: string }> };

export function generateStaticParams() {
  return PLANT_DISEASES.map((p) => ({ plant: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { plant } = await params;
  const p = getPlantDiseases(plant);
  if (!p) return {};
  return {
    title: `بیماری‌های ${p.plant}`,
    description: `فهرست بیماری‌هایی که از روی عکس برگ ${p.plant} تشخیص می‌دهیم.`,
    alternates: { canonical: `/diseases/${p.slug}` },
  };
}

export default async function PlantDiseasesPage({ params }: Props) {
  const { plant } = await params;
  const p = getPlantDiseases(plant);
  if (!p) notFound();
  const count = p.diseases.length.toLocaleString('fa-IR');

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <nav aria-label="مسیر صفحه" className="crumbs">
            <Link href="/">خانه</Link> / <Link href="/#diseases">بیماری‌ها</Link> /{' '}
            <span aria-current="page">{p.plant}</span>
          </nav>
          <h1>بیماری‌های {p.plant}</h1>
          <p className="lead">
            {count} بیماری یا آسیب از روی عکس برگ {p.plant} تشخیص داده می‌شود. مدل‌ها همیشه در حال
            به‌روزرسانی هستند.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="disease-detail-grid">
            {p.diseases.map((d) => (
              <article className="card" key={d.name}>
                <h2 className="disease-title">{d.name}</h2>
                <p>{d.description}</p>
              </article>
            ))}
          </div>
          <p style={{ marginBlockStart: '2rem' }}>
            <Link className="btn green" href="/#detector">
              تشخیص بیماری {p.plant}
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
