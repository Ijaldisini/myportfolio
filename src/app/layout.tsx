import type { Metadata } from 'next';
import './globals.css';
import { siteOpenGraph } from './openGraph';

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
  openGraph: {
    ...siteOpenGraph,
    url: siteUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MyPortfolio',
    description: 'Personal portfolio website for Raditya Fahrizal.',
    images: [siteOpenGraph.images[0].url],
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
