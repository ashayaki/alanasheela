import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#4a5438',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.alanasheela.shop'),
  applicationName: 'ASC Lala',
  title: 'ASC — Lala Style Picks | Inspirasi Belanja Modis Ala Lala',
  description:
    'Platform kurasi belanja affiliate resmi ASC (Alana Sheela Clarissa). INSPIRED BY LALA, PICKED FOR YOU. Temukan rekomendasi tops, bottoms, gamis, abaya, hijab, dan aksesoris rating 4.5+ di alanasheela.shop.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ASC Lala',
  },
  verification: {
    google: 'lmYiEY9M3o-Byv6SmYyME6LPycocowGk4lruf1ohnBM',
    yandex: 'b4d4a332d9d485ce',
    other: {
      'msvalidate.01': '0B81E05FF73DE125691370C24284A71A',
      'p:domain_verify': 'cbfbdcee7f517d2728178894731c4336',
    },
  },
  keywords: [
    'ASC',
    'Alana Sheela Clarissa',
    'Lala Style Picks',
    'Lala',
    'alanasheela.shop',
    'Affiliate Fashion',
    'Gamis',
    'Abaya',
    'Hijab',
    'Tops',
    'Bottoms',
    'Aksesoris',
  ],
  authors: [{ name: 'ASC (Alana Sheela Clarissa)' }],
  openGraph: {
    title: 'ASC — Lala Style Picks | INSPIRED BY LALA, PICKED FOR YOU',
    description: 'Inspirasi Belanja Modis Ala Lala di alanasheela.shop.',
    url: 'https://alanasheela.shop',
    siteName: 'ASC (Alana Sheela Clarissa)',
    images: [
      {
        url: '/lala-dress/lala-kondangan-01-sage-champagne.jpg',
        width: 1200,
        height: 630,
        alt: 'ASC — Lala Style Picks',
      },
    ],
    locale: 'id_ID',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ASC — Lala Style Picks',
    description: 'INSPIRED BY LALA, PICKED FOR YOU • alanasheela.shop',
    images: ['/lala-dress/lala-kondangan-01-sage-champagne.jpg'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=2', sizes: 'any' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico?v=2',
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <head>
        <meta
          name="google-site-verification"
          content="lmYiEY9M3o-Byv6SmYyME6LPycocowGk4lruf1ohnBM"
        />
        <meta name="yandex-verification" content="b4d4a332d9d485ce" />
        <meta
          name="msvalidate.01"
          content="0B81E05FF73DE125691370C24284A71A"
        />
        <meta
          name="p:domain_verify"
          content="cbfbdcee7f517d2728178894731c4336"
        />
        <link rel="icon" href="/favicon.ico?v=2" sizes="any" />
        <link rel="icon" type="image/png" sizes="512x512" href="/icons/icon-512x512.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
      </head>
      <body className="antialiased min-h-screen bg-[#fbf9f5] text-[#24281e] font-sans selection:bg-[#e4ede0] selection:text-[#2d361f]">
        {children}
      </body>
    </html>
  );
}
