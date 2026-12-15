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
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    ...baseConfig,
    env: {
      // اولویت با متغیر محیطی است (.env.local یا build-arg).
      // اگر ست نشده باشد:
      //   npm run dev  -> http://localhost:8000  (بک‌اند لوکال)
      //   build        -> ''  یعنی همان دامنه و /api از طریق nginx
      NEXT_PUBLIC_API_URL:
        process.env.NEXT_PUBLIC_API_URL ?? (isDev ? 'http://localhost:8000' : ''),
    },
  };
}
