import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';
import { getLogoPath } from '@/lib/logo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} | ${SITE.title}`,
    short_name: SITE.name,
    description: SITE.description,
    lang: 'fa',
    dir: 'rtl',
    start_url: '/',
    display: 'standalone',
    background_color: '#EEF3EC',
    theme_color: '#14342B',
    icons: [{ src: getLogoPath(), sizes: 'any' }],
  };
}
