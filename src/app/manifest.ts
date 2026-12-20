import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ASC — Lala Style Picks',
    short_name: 'ASC Lala',
    description:
      'Platform kurasi belanja fashion pilihan Lala (Alana Sheela Clarissa) — Shopee, TikTok Shop, Amazon & AliExpress di alanasheela.shop.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#fbf9f5',
    theme_color: '#4a5438',
    lang: 'id',
    categories: ['shopping', 'lifestyle', 'fashion'],
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
