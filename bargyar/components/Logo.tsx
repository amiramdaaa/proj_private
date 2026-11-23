import Link from 'next/link';
import { SITE } from '@/lib/site';
import { getLogoPath } from '@/lib/logo';

export default function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link
      href="/"
      className={`brand${onDark ? ' on-dark' : ''}`}
      aria-label={`${SITE.name}، صفحه اصلی`}
    >
      <img src={getLogoPath()} alt="" height={44} className="brand-img" />
      {!SITE.logoHasText && <span>{SITE.name}</span>}
    </Link>
  );
}
