import type { Metadata } from 'next';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://myportfolio.example.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'MyPortfolio',
    template: '%s | MyPortfolio',
  },
  description: 'Personal portfolio website for Raditya Fahrizal.',
  keywords: ['portfolio', 'raditya', 'fahrizal'],
  authors: [{ name: 'Raditya Fahrizal' }],
  robots: {
    index: true,
    follow: true,
    googleBot: 'index, follow',
  },
  openGraph: {
    title: 'MyPortfolio',
    description: 'Personal portfolio website for Raditya Fahrizal.',
    url: siteUrl,
    siteName: 'MyPortfolio',
    images: [
      {
        url: '/images/hero.png',
        width: 1200,
        height: 630,
        alt: 'MyPortfolio cover image',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MyPortfolio',
    description: 'Personal portfolio website for Raditya Fahrizal.',
    images: ['/images/hero.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
