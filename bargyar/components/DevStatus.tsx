'use client';

import { useEffect, useState } from 'react';

type PlantInfo = { slug: string; available: boolean };
type State = 'unset' | 'checking' | 'ok' | 'down';

/** فقط هنگام توسعه (npm run dev) در گوشه‌ی صفحه وضعیت اتصال به بک‌اند را نشان می‌دهد. */
export default function DevStatus() {
  const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
  const [state, setState] = useState<State>(api ? 'checking' : 'unset');
  const [found, setFound] = useState<{ ok: number; total: number }>({ ok: 0, total: 0 });

  useEffect(() => {
    if (!api) return;
    fetch(`${api}/api/v1/plants`)
      .then((r) => r.json())
      .then((list: PlantInfo[]) => {
        setFound({ ok: list.filter((p) => p.available).length, total: list.length });
        setState('ok');
      })
      .catch(() => setState('down'));
  }, [api]);

  if (process.env.NODE_ENV !== 'development') return null;

  const text = {
    unset: 'NEXT_PUBLIC_API_URL تنظیم نشده. فایل .env.local را بررسی کنید و سایت را دوباره اجرا کنید.',
    checking: 'در حال بررسی اتصال به بک‌اند…',
    ok: `بک‌اند وصل است (${api}). فایل مدل پیداشده: ${found.ok} از ${found.total}`,
    down: `به بک‌اند (${api}) نمی‌رسد. آیا روشن است؟ آدرس سایت با ALLOWED_ORIGINS یکی است؟`,
  }[state];

  return (
    <div className={`dev-status dev-${state}`} role="status" dir="rtl">
      {state === 'ok' ? '✓ ' : state === 'checking' ? '' : '✗ '}
      {text}
    </div>
  );
}
