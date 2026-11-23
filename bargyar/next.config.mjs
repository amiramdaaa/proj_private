import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {import('next').NextConfig} */
const baseConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default function config(phase) {
  return {
    ...baseConfig,
    env: {
      // npm run dev: بک‌اند محلی (http://localhost:8000).
      // نسخه‌ی نهایی (build): خالی = همان دامنه‌ی سایت. یعنی وقتی سایت روی http://bargyarsepehr.ir باز است
      // درخواست‌ها به http://bargyarsepehr.ir/api/... می‌روند و وقتی روی https است به https://bargyarsepehr.ir/api/...
      // برای آدرس دیگر، NEXT_PUBLIC_API_URL را در .env.local بنویسید.
      NEXT_PUBLIC_API_URL:
        process.env.NEXT_PUBLIC_API_URL || (phase === PHASE_DEVELOPMENT_SERVER ? 'http://bargyarsepehr.ir/api' : ''),
    },
  };
}
