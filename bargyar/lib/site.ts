export const SITE = {
  name: 'برگ‌یار',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://bargyarsepehr.ir').replace(/\/$/, ''),
  title: 'تشخیص بیماری گیاه از روی عکس برگ',
  description:
    'عکس برگ گیاه را بارگذاری کنید، نام گیاه را انتخاب کنید و در چند ثانیه نوع بیماری احتمالی آن را ببینید.',
  locale: 'fa_IR',
  /** اگر نام برند داخل خود لوگو نوشته شده، true کنید تا نام دوباره کنار لوگو نیاید */
  logoHasText: false,
} as const;
