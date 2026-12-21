export interface MixMatchItem {
  id: string;
  slotLabel: string; // e.g. 'Hijab', 'Atasan', 'Outer', 'Bawahan', 'Gamis', 'Abaya', 'Tas', 'Sepatu', 'Jam Tangan', 'Aksesoris'
  slotIcon?: string;
  name: string;
  color?: string;
  image: string;
  platform: 'shopee' | 'amazon' | 'aliexpress';
  marketplaceName: string;
  affiliateUrl: string;
  productId?: string;
  categoryTab?: string;
}

export interface MixMatchLook {
  id: string;
  muse: 'lala' | 'erika';
  title: string;
  subtitle: string;
  occasion: string;
  badge?: string;
  fullLookImage?: string;
  pinterestPinId?: string;
  pinterestPinHeight?: number;
  note: string;
  items: MixMatchItem[];
}

export const ASC_MIX_MATCH_LOOKS: MixMatchLook[] = [
  {
    id: 'look-01',
    muse: 'lala',
    title: 'Quiet Luxury Monochrome Blazer',
    subtitle:
      'Padu padan smart-casual elegan: blazer hitam aksen manset kotak, inner abu charcoal (tersedia opsi turtleneck & lengan pendek adem), jeans cutbray hitam, hijab taupe renda, tas anyaman espresso, slingback croco & jam tangan Curren.',
    occasion: 'Office, Meeting & Smart-Casual',
    badge: 'Quiet Luxury • 8 Pieces',
    pinterestPinId: '1142858842981871028',
    pinterestPinHeight: 714,
    note: 'Look serba monokrom hitam-charcoal dengan sentuhan hangat taupe dan cokelat espresso ini langsung ngasih kesan rapi, ramping, dan classy! Ada dua opsi inner (turtleneck rajut atau kaos lengan pendek adem) biar tetap nyaman di segala cuaca.',
    items: [
      {
        id: 'look-01-hijab',
        slotLabel: 'Hijab',
        slotIcon: '🧕',
        name: 'Hijab Taupe Greige Pinggiran Renda Brokat Halus',
        color: 'Warm Taupe / Greige',
        image: '/products/hijab-taupe-eyelash-lace-trim.webp',
        platform: 'shopee',
        marketplaceName: 'Shopee',
        affiliateUrl: 'https://s.shopee.co.id/BWK9DZs83',
        productId: 'asc-hj-08',
        categoryTab: 'hijab',
      },
      {
        id: 'look-01-outer',
        slotLabel: 'Outer / Blazer',
        slotIcon: '🧥',
        name: 'Blazer Hitam Double-Breasted Lipatan Lengan Motif Kotak',
        color: 'Hitam + Manset Kotak Cokelat-Krem',
        image: '/products/tops-black-blazer-plaid-cuffs.webp',
        platform: 'shopee',
        marketplaceName: 'Shopee',
        affiliateUrl: 'https://s.shopee.co.id/1qeY8JB3Ez',
        productId: 'asc-tp-23',
        categoryTab: 'tops',
      },
      {
        id: 'look-01-inner-main',
        slotLabel: 'Inner (Turtleneck)',
        slotIcon: '🧶',
        name: 'Atasan Rajut Turtleneck Abu Charcoal Halus',
        color: 'Charcoal Grey',
        image: '/products/tops-charcoal-grey-turtleneck-knit.webp',
        platform: 'shopee',
        marketplaceName: 'Shopee',
        affiliateUrl: 'https://s.shopee.co.id/2VuEvuLI2D',
        productId: 'asc-tp-24',
        categoryTab: 'tops',
      },
      {
        id: 'look-01-inner-alt',
        slotLabel: 'Inner Alternatif (Lengan Pendek)',
        slotIcon: '👚',
        name: 'Kaos Inner Lengan Pendek Abu Charcoal Slim-Fit Adem',
        color: 'Dark Charcoal Grey',
        image: '/products/tops-charcoal-short-sleeve-inner-tee.webp',
        platform: 'shopee',
        marketplaceName: 'Shopee',
        affiliateUrl: 'https://s.shopee.co.id/4VfJJhSRn9',
        productId: 'asc-tp-25',
        categoryTab: 'tops',
      },
      {
        id: 'look-01-bottoms',
        slotLabel: 'Bawahan (Jeans)',
        slotIcon: '👖',
        name: 'Celana Jeans Highwaist Cutbray / Bootcut Hitam Pekat',
        color: 'Jet Black',
        image: '/products/bottoms-black-highwaist-bootcut-jeans.webp',
        platform: 'shopee',
        marketplaceName: 'Shopee',
        affiliateUrl: 'https://s.shopee.co.id/LpkKhGn6R',
        productId: 'asc-bt-06',
        categoryTab: 'bottoms',
      },
      {
        id: 'look-01-bag',
        slotLabel: 'Tas',
        slotIcon: '👜',
        name: 'Tas Clutch Top-Handle Anyaman Cokelat Espresso Kunci Gold',
        color: 'Dark Espresso Brown',
        image: '/products/tas-espresso-woven-gold-clasp-clutch.webp',
        platform: 'shopee',
        marketplaceName: 'Shopee',
        affiliateUrl: 'https://s.shopee.co.id/2BHOX17yel',
        productId: 'asc-tas-02',
        categoryTab: 'tas',
      },
      {
        id: 'look-01-shoes',
        slotLabel: 'Sepatu',
        slotIcon: '👠',
        name: 'Sepatu Heels Slingback Pointed Toe Motif Croco Hitam',
        color: 'Hitam Croco Glossy',
        image: '/products/sepatu-black-croco-pointed-slingback-heels.webp',
        platform: 'shopee',
        marketplaceName: 'Shopee',
        affiliateUrl: 'https://s.shopee.co.id/5VXqV01XG8',
        productId: 'asc-sp-15',
        categoryTab: 'sepatu',
      },
      {
        id: 'look-01-watch',
        slotLabel: 'Jam Tangan',
        slotIcon: '⌚',
        name: 'Jam Tangan Wanita CURREN Minimalis Hitam Bezel Rose Gold Strap Mesh',
        color: 'Hitam Matte + Rose Gold',
        image: '/products/aksesoris-curren-black-rosegold-mesh-watch.webp',
        platform: 'shopee',
        marketplaceName: 'Shopee',
        affiliateUrl: 'https://s.shopee.co.id/LpkLg0GJi',
        productId: 'asc-ak-27',
        categoryTab: 'accessories',
      },
    ],
  },
];
