import withPWAInit from "@ducanh2912/next-pwa";
import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const withPWA = withPWAInit({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  fallbacks: {
    document: '/offline', // Fallback to our new offline page
  },
  workboxOptions: {
    disableDevLogs: true,
  },
});

const nextConfig: NextConfig = {
  output: 'standalone',


  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'pollinations.ai' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'oaidalleapiprodscus.blob.core.windows.net' },
      { protocol: 'https', hostname: 'db.hunvpwjggejjgfackeim.supabase.co' },
      { protocol: 'https', hostname: 'hunvpwjggejjgfackeim.supabase.co' },
    ],
  },
  async headers() {
    const isDev = process.env.NODE_ENV === 'development';
    
    const cspHeader = `
      default-src 'self';
      script-src 'self' 'unsafe-eval' 'unsafe-inline';
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
      img-src 'self' blob: data: pollinations.ai images.unsplash.com oaidalleapiprodscus.blob.core.windows.net db.hunvpwjggejjgfackeim.supabase.co hunvpwjggejjgfackeim.supabase.co;
      font-src 'self' data: https://fonts.gstatic.com;
      connect-src 'self' http://localhost:3001 http://127.0.0.1:3001 ws://localhost:3001 ws://127.0.0.1:3001 wss://localhost:3001 wss://localhost:3001 https://news-api-09e3.onrender.com wss://news-api-09e3.onrender.com;
      object-src 'none';
      base-uri 'self';
      form-action 'self';
      frame-ancestors 'none';
    `.replace(/\s{2,}/g, ' ').trim();

    const headers = [
      { key: 'Content-Security-Policy', value: cspHeader },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
    ];

    if (!isDev) {
      headers.push({ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' });
    }

    return [
      {
        source: '/(.*)',
        headers: headers,
      },
    ];
  },
  async rewrites() {
    const isDev = process.env.NODE_ENV === 'development';
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.nexpress.io/api';
    
    return [
      {
        source: '/api/:path*',
        destination: isDev ? 'http://localhost:3001/api/:path*' : `${apiUrl}/:path*`,
      },
    ];
  },
};

export default withNextIntl(withPWA(nextConfig));
