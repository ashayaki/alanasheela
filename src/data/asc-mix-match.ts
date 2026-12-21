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

export const ASC_MIX_MATCH_LOOKS: MixMatchLook[] = [];
