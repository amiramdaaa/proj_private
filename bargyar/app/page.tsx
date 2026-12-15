import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} | ${SITE.title}` },
  alternates: { canonical: '/' },
};

const LEAF = 'M5 19c0-8 5-13 14-14-1 9-6 14-14 14Zm0 0 7-7';
const CAMERA = 'M4 8h3l1.5-2h7L17 8h3v11H4V8Zm8 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z';
const CHAT = 'M4 5h16v11H9l-5 4V5Z';

function Icon({ d }: { d: string }) {
  return (
    <span className="ba-tile-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
        <path d={d} />
      </svg>
    </span>
  );
}

export default function Home() {
  return (
    <main className="ba-app">
      <div className="wrap">
        <header className="ba-hello">
          <p className="ba-sub">به {SITE.name} خوش آمدید</p>
          <h1>چه کمکی از دستتان برمی‌آید؟</h1>
        </header>

        <nav className="ba-tiles" aria-label="بخش‌های سایت">
          <Link href="/plants" className="ba-tile ba-tile--big">
            <Icon d={LEAF} />
            <div>
              <h2>گیاهان</h2>
              <p>بیماری‌ها و آفات هشت گیاه پروژه را ببینید</p>
            </div>
          </Link>

          <Link href="/diagnose" className="ba-tile">
            <Icon d={CAMERA} />
            <div>
              <h2>تشخیص با عکس</h2>
              <p>عکس برگ را بفرستید تا بیماری احتمالی را بررسی کنیم</p>
            </div>
          </Link>

          <Link href="/chat" className="ba-tile">
            <Icon d={CHAT} />
            <div>
              <h2>گفتگو با دستیار</h2>
              <p>هر سؤالی درباره‌ی بیماری و آفات دارید بپرسید</p>
            </div>
          </Link>
        </nav>
      </div>
    </main>
  );
}
