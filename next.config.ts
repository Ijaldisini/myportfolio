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

const nextConfig: NextConfig = {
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
