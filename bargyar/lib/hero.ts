import fs from 'node:fs';
import path from 'node:path';

/**
 * عکس پس‌زمینه‌ی بالای صفحه را خودکار از پوشه‌ی public پیدا می‌کند.
 * نام فایل: hero.jpg / hero.png / hero.webp / hero.avif
 * اگر فایلی نباشد null برمی‌گرداند و پس‌زمینه‌ی سبز با طرح رگبرگ نشان داده می‌شود.
 */
export function getHeroImagePath(): string | null {
  try {
    const files = fs.readdirSync(path.join(process.cwd(), 'public'));
    const found = files.find((f) => /^hero\.(jpe?g|png|webp|avif)$/i.test(f));
    if (found) return `/${found}`;
  } catch {
    /* ignore */
  }
  return null;
}
