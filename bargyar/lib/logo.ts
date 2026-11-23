import fs from 'node:fs';
import path from 'node:path';

/**
 * فایل لوگو را خودکار در پوشه‌ی public پیدا می‌کند.
 * هر نامی مثل logo.png / Logo.PNG / logo.svg / logo.jpg / logo.jpeg / logo.webp قبول است.
 */
export function getLogoPath(): string {
  try {
    const files = fs.readdirSync(path.join(process.cwd(), 'public'));
    const found = files.find((f) => /^logo\.(svg|png|webp|jpe?g)$/i.test(f));
    if (found) return `/${found}`;
  } catch {
    /* ignore */
  }
  return '/logo.png';
}
