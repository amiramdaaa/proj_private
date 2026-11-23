# برگ‌یار — فرانت‌اند (Next.js 15، App Router)

## اجرا
```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_SITE_URL را به دامنه‌ی خودتان تغییر دهید
npm run dev
```

## اتصال به بک‌اند
سایت با API بک‌اند (پوشه‌ی `bargyar-backend`) کار می‌کند و دو آدرس را صدا می‌زند:

- `GET {API}/api/v1/plants` برای فهرست گیاهان در مرحله‌ی انتخاب گیاه (فقط گیاهانی که `available: true` هستند)
- `POST {API}/api/v1/plants/{slug}/diagnoses` با `multipart/form-data` و فیلد `image` برای تشخیص بیماری

آدرس بک‌اند را `NEXT_PUBLIC_API_URL` تعیین می‌کند. هنگام `npm run dev` اگر تنظیم نشده باشد، خودکار `http://localhost:8000` است. روی سرور واقعی باید حتماً تنظیمش کنید. فهرست گیاهان و بیماری‌ها فقط در بک‌اند (`data/models.json`) نگهداری می‌شود و سایت نیازی به تغییر ندارد.

## سئو (آنچه پیاده شده)
- Metadata API: عنوان با قالب، توضیحات، کلمات کلیدی، canonical، Open Graph، Twitter Card، robots
- `sitemap.xml`، `robots.txt` و `manifest` به‌صورت خودکار
- JSON-LD: WebSite، WebApplication، FAQPage، BreadcrumbList
- `lang="fa"` و `dir="rtl"`، یک `h1` در هر صفحه، سلسله‌مراتب درست عنوان‌ها، تگ‌های semantic
- فونت با `next/font` (بدون درخواست خارجی و بدون CLS)، تصاویر با `alt`
- هدرهای امنیتی، حذف `X-Powered-By`، فشرده‌سازی
- دسترس‌پذیری: لینک پرش به محتوا، focus قابل‌دیدن، `aria-live` برای نتیجه، احترام به `prefers-reduced-motion`

## قبل از انتشار
1. `public/og.png` (۱۲۰۰×۶۳۰) اضافه کنید.
2. `NEXT_PUBLIC_SITE_URL` را روی دامنه‌ی واقعی بگذارید.
3. سایت را در Google Search Console ثبت و `sitemap.xml` را ارسال کنید (کد تأیید در `app/layout.tsx` کامنت شده).

## لوگو و اطلاعات شرکت
- لوگوی خودتان را با نام `logo` و هر پسوندی (`png`، `svg`، `jpg`، `webp`) در پوشه‌ی `public/` بگذارید و فایل نمونه را پاک کنید. سایت خودکار آن را پیدا می‌کند و برای favicon هم به کار می‌برد. بعد از تغییر، سرور را با Ctrl+C ببندید و دوباره `npm run dev` بزنید.
- اگر نام برند داخل خود لوگو نوشته شده، در `lib/site.ts` مقدار `logoHasText` را `true` کنید.
- شماره‌ها، ایمیل، آدرس، ساعت کاری و متن «درباره ما» را فقط در `lib/company.ts` ویرایش کنید؛ در صفحه‌ی اصلی، `/about`، `/contact`، فوتر و داده‌ی ساختاریافته‌ی گوگل خودکار تغییر می‌کند.

## عکس بالای صفحه
عکس پس‌زمینه‌ی بالای صفحه‌ی اصلی را با نام `hero.jpg` (یا png/webp) در `public/` بگذارید؛ اندازه‌ی پیشنهادی ۱۹۲۰×۹۰۰ و بهتر است سوژه‌ی اصلی سمت چپ عکس باشد چون متن سمت راست قرار می‌گیرد. اگر عکس نگذارید، پس‌زمینه‌ی سبز با طرح رگبرگ نمایش داده می‌شود.
