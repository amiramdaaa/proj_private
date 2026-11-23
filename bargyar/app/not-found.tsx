import Link from 'next/link';

export const metadata = { title: 'صفحه پیدا نشد', robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap section">
      <h1>این صفحه پیدا نشد</h1>
      <p>آدرس را بررسی کنید یا به صفحه‌ی اصلی برگردید.</p>
      <p>
        <Link className="btn" href="/">
          رفتن به صفحه اصلی
        </Link>
      </p>
    </div>
  );
}
