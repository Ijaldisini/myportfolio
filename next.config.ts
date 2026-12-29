import type { NextConfig } from 'next';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
let supabaseHostname: string | undefined;

if (supabaseUrl) {
  try {
    const parsedSupabaseUrl = new URL(supabaseUrl);
    if (parsedSupabaseUrl.protocol === 'https:') {
      supabaseHostname = parsedSupabaseUrl.hostname;
    }
  } catch {
    supabaseHostname = undefined;
  }
}

const supabaseOrigin = supabaseHostname ? ` https://${supabaseHostname}` : '';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Content-Security-Policy-Report-Only',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: blob:${supabaseOrigin}`,
      "font-src 'self' data:",
      `connect-src 'self'${supabaseOrigin}`,
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
    ].join('; '),
  },
];

const nextConfig: NextConfig = {
  async headers() {
    // HSTS belongs at the verified HTTPS ingress.
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  images: {
    remotePatterns: [
      ...['portfolio', 'certificates'].map((bucket) => ({
        protocol: 'https' as const,
        hostname: supabaseHostname ?? 'ezwbsrtncpnvwluppnrq.supabase.co',
        port: '',
        pathname: `/storage/v1/object/public/${bucket}/**`,
      })),
    ],
  },
  async redirects() {
    return [
      {
        source: '/about',
        destination: '/#about',
        permanent: false,
      },
      {
        source: '/contact',
        destination: '/#contact',
        permanent: false,
      },
      {
        source: '/certificates',
        destination: '/#certificates',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
