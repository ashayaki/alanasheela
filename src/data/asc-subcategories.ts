import { ASCProduct } from '@/data/asc-products';

export interface SubCategoryDef {
  id: string;
  label: string;
  match: (product: ASCProduct) => boolean;
  /** Keep visible in sidebar even when count is 0 (e.g., One Set, Celana) */
  alwaysShow?: boolean;
  /** Optional silhouette sub-items (e.g., Rok -> Plisket, A-Line & Flare, Susun & Layer, Span & Lurus) */
  children?: SubCategoryDef[];
}

export interface SidebarCategoryItem {
  id: 'all' | 'tops' | 'bottoms' | 'one-piece' | 'hijab' | 'tas' | 'sepatu' | 'accessories';
  label: string;
}

const getTitleText = (p: ASCProduct) => `${p.name} ${p.badge}`.toLowerCase();
const getFullText = (p: ASCProduct) => `${p.name} ${p.badge} ${p.fabric} ${p.description}`.toLowerCase();

/** Helper: bahan jeans/denim asli (bukan sekadar warna "biru denim" pada rok plisket) */
export const isJeansBottom = (p: ASCProduct): boolean => {
  if (p.category !== 'bottoms') return false;
  const text = `${p.name} ${p.fabric}`.toLowerCase();
  return /\bjeans\b|bahan denim|kain denim|rok denim|celana denim|denim wash|snow-wash/.test(text);
};

export const isCelanaNonJeans = (p: ASCProduct): boolean => {
  if (p.category !== 'bottoms') return false;
  return /celana|kulot|trouser|pants/.test(getTitleText(p)) && !isJeansBottom(p);
};

export const isRokNonJeans = (p: ASCProduct): boolean => {
  if (p.category !== 'bottoms') return false;
  return !isJeansBottom(p) && !isCelanaNonJeans(p);
};

export const isOneSetProduct = (p: ASCProduct): boolean => {
  return /\bone set\b|pajama set|setelan/.test(getTitleText(p));
};

export const matchesMainCategory = (product: ASCProduct, activeCategory: string): boolean => {
  if (activeCategory === 'all') return true;
  if (activeCategory === 'shopee') return product.platforms.includes('shopee');
  if (activeCategory === 'amazon') return product.platforms.includes('amazon');
  if (activeCategory === 'aliexpress') return product.platforms.includes('aliexpress');
  if (activeCategory === 'one-piece') {
    return product.category === 'gamis' || product.category === 'abaya' || isOneSetProduct(product);
  }
  return product.category === activeCategory;
};

/** 8 Menu Samping di Sticky Sidebar (tanpa 3 onlineshop; Gamis + Abaya digabung ke One Piece / Set) */
export const SIDEBAR_CATEGORIES: SidebarCategoryItem[] = [
  { id: 'all', label: 'Semua' },
  { id: 'tops', label: 'Tops' },
  { id: 'bottoms', label: 'Bottoms' },
  { id: 'one-piece', label: 'One Piece / Set' },
  { id: 'hijab', label: 'Hijab' },
  { id: 'tas', label: 'Tas' },
  { id: 'sepatu', label: 'Sepatu' },
  { id: 'accessories', label: 'Aksesoris' },
];

export const MAIN_CATEGORY_LABELS: Record<string, string> = {
  all: 'Semua Koleksi',
  tops: 'Tops',
  bottoms: 'Bottoms',
  'one-piece': 'One Piece / Set',
  tas: 'Tas',
  sepatu: 'Sepatu',
  gamis: 'Gamis',
  abaya: 'Abaya',
  hijab: 'Hijab',
  accessories: 'Aksesoris',
  shopee: 'Shopee',
  amazon: 'Amazon',
  aliexpress: 'AliExpress',
};

/** Dropdown sub-kategori bersih per menu samping */
export const CATEGORY_SUBCATEGORIES: Record<string, SubCategoryDef[]> = {
  // 1. Tops: Blouse, Kemeja, Tunik, Inner, Outer
  tops: [
    {
      id: 'blouse',
      label: 'Blouse',
      match: (p) => /\bblouse\b|\bblus\b|sweater/.test(getTitleText(p)) && !/\btunik\b/.test(getTitleText(p)),
    },
    {
      id: 'kemeja',
      label: 'Kemeja',
      match: (p) => /\bkemeja\b/.test(getTitleText(p)),
    },
    {
      id: 'tunik',
      label: 'Tunik',
      match: (p) => /\btunik\b/.test(getTitleText(p)),
    },
    {
      id: 'inner',
      label: 'Inner',
      match: (p) => /\binner\b|\bkaos\b|turtleneck/.test(getTitleText(p)),
    },
    {
      id: 'outer',
      label: 'Outer',
      match: (p) => /cardigan|\bvest\b|rompi|blazer|jacket|jaket|fleece|outer/.test(getTitleText(p)),
    },
  ],

  // 2. Bottoms: Rok (turunan siluet saja, tanpa printed), Celana (turunan siluet), dan Jeans berdiri sendiri
  bottoms: [
    {
      id: 'rok',
      label: 'Rok',
      match: isRokNonJeans,
      alwaysShow: true,
      children: [
        {
          id: 'rok-plisket',
          label: 'Plisket',
          match: (p) => isRokNonJeans(p) && /plisket|pleat/.test(getTitleText(p)),
        },
        {
          id: 'rok-aline-flare',
          label: 'A-Line & Flare',
          match: (p) =>
            isRokNonJeans(p) &&
            /a-line|flare|klok|bias-cut|saku|shimmer|sifon|crinkle|laser|toile|dandelion|flowy/.test(getTitleText(p)) &&
            !/span|lurus|straight|column/.test(getTitleText(p)),
        },
        {
          id: 'rok-susun-layer',
          label: 'Susun & Layer',
          match: (p) =>
            isRokNonJeans(p) &&
            /susun|tier|ruffle|layer|asimetris|cake|tingkat|tule|tutu|tulle|fairy/.test(getTitleText(p)),
        },
        {
          id: 'rok-span-lurus',
          label: 'Span & Lurus',
          match: (p) => isRokNonJeans(p) && /span|lurus|straight|column|tailored|ribbed/.test(getTitleText(p)),
        },
      ],
    },
    {
      id: 'celana',
      label: 'Celana',
      match: isCelanaNonJeans,
      alwaysShow: true,
      children: [
        {
          id: 'celana-kulot',
          label: 'Kulot & Wide-Leg',
          match: (p) => isCelanaNonJeans(p) && /kulot|wide-leg|palazzo/.test(getTitleText(p)),
        },
        {
          id: 'celana-straight',
          label: 'Straight & Lurus',
          match: (p) => isCelanaNonJeans(p) && /straight|lurus|tailored|kerja/.test(getTitleText(p)),
        },
        {
          id: 'celana-cutbray',
          label: 'Cutbray & Flare',
          match: (p) => isCelanaNonJeans(p) && /cutbray|bootcut|flare/.test(getTitleText(p)),
        },
      ],
    },
    {
      id: 'jeans',
      label: 'Jeans',
      match: isJeansBottom,
      alwaysShow: true,
    },
  ],

  // 3. One Piece / Set: One Set, Abaya, Gamis
  'one-piece': [
    {
      id: 'one-set',
      label: 'One Set',
      match: isOneSetProduct,
      alwaysShow: true,
    },
    {
      id: 'abaya',
      label: 'Abaya',
      match: (p) => p.category === 'abaya',
      alwaysShow: true,
    },
    {
      id: 'gamis',
      label: 'Gamis',
      match: (p) => p.category === 'gamis',
      alwaysShow: true,
    },
  ],

  // 4. Hijab: cukup 3 dropdown — Hijab Instan, Pashmina, Segi Empat
  hijab: [
    {
      id: 'hijab-instan',
      label: 'Hijab Instan',
      match: (p) => /instan|instant/.test(getTitleText(p)),
      alwaysShow: true,
    },
    {
      id: 'pashmina',
      label: 'Pashmina',
      match: (p) => /pashmina/.test(getTitleText(p)) || !/instan|instant|segi empat|segi 4|square/.test(getTitleText(p)),
      alwaysShow: true,
    },
    {
      id: 'segi-empat',
      label: 'Segi Empat',
      match: (p) => /segi empat|segi 4|square/.test(getTitleText(p)),
      alwaysShow: true,
    },
  ],

  // 5. Tas: kategori paling umum berdasarkan desain
  tas: [
    {
      id: 'shoulder-bag',
      label: 'Shoulder Bag',
      match: (p) => /bahu|hobo|crescent|shoulder|saddle|baguette|east-west/.test(getTitleText(p)),
    },
    {
      id: 'handbag',
      label: 'Handbag',
      match: (p) => /handbag|jinjing|satchel|top-handle|doctor|bowling|kelly|birkin|box|dome|kerang|vanity/.test(getTitleText(p)),
    },
    {
      id: 'sling-bag',
      label: 'Sling Bag',
      match: (p) => /selempang|sling|crossbody|bulat/.test(getTitleText(p)),
    },
    {
      id: 'tote-bag',
      label: 'Tote Bag',
      match: (p) => /\btote\b/.test(getTitleText(p)),
    },
    {
      id: 'bucket-bag',
      label: 'Bucket Bag',
      match: (p) => /bucket/.test(getTitleText(p)),
    },
    {
      id: 'clutch',
      label: 'Clutch',
      match: (p) => /clutch|pouch/.test(getTitleText(p)),
    },
    {
      id: 'backpack',
      label: 'Backpack',
      match: (p) => /ransel|backpack/.test(getTitleText(p)),
    },
  ],

  // 6. Sepatu: kategori paling umum — Heels, Flat, Sneaker, Sandal & Mules
  sepatu: [
    {
      id: 'heels',
      label: 'Heels',
      match: (p) => /heels|slingback|sling back|stiletto|kitten|pump|\bhak\b/.test(getTitleText(p)),
    },
    {
      id: 'flat',
      label: 'Flat',
      match: (p) =>
        /flatshoes|\bflat\b|ballet|balerina|mary jane|loafers|moccasin|slip-on|slip on/.test(getTitleText(p)) &&
        !/heels|sneaker/.test(getTitleText(p)),
    },
    {
      id: 'sneaker',
      label: 'Sneaker',
      match: (p) => /sneaker|sport|running|trainer/.test(getTitleText(p)),
    },
    {
      id: 'sandal-mules',
      label: 'Sandal & Mules',
      match: (p) => /sandal|mules|selop/.test(getTitleText(p)),
    },
  ],

  // 7. Aksesoris: Bros, Kacamata, Belt, Jam Tangan, Shawl
  accessories: [
    {
      id: 'bros',
      label: 'Bros',
      match: (p) => /\bbros\b|brooch/.test(getTitleText(p)),
    },
    {
      id: 'kacamata',
      label: 'Kacamata',
      match: (p) => /kacamata|sunglasses|glasses/.test(getTitleText(p)),
    },
    {
      id: 'belt',
      label: 'Belt',
      match: (p) => /ikat pinggang|\bbelt\b|waist chain|rantai/.test(getTitleText(p)) && !/\bbros\b/.test(getTitleText(p)),
    },
    {
      id: 'jam-tangan',
      label: 'Jam Tangan',
      match: (p) => /jam tangan|watch/.test(getTitleText(p)),
    },
    {
      id: 'shawl',
      label: 'Shawl',
      match: (p) => /shawl|scarf|poncho|wrap|syal/.test(getFullText(p)),
    },
  ],
};

export function getSubCategoriesFor(category: string): SubCategoryDef[] {
  return CATEGORY_SUBCATEGORIES[category] || [];
}

/** Find a SubCategoryDef by ID (supports both top-level dropdown items and nested silhouette children) */
export function findSubCategoryDef(category: string, subCategoryId: string): SubCategoryDef | undefined {
  const defs = getSubCategoriesFor(category);
  for (const def of defs) {
    if (def.id === subCategoryId) return def;
    if (def.children) {
      const child = def.children.find((c) => c.id === subCategoryId);
      if (child) return child;
    }
  }
  return undefined;
}

/** Build readable breadcrumb label for an active subCategoryId (e.g., "Rok › Plisket") */
export function getSubCategoryBreadcrumb(category: string, subCategoryId: string): string | null {
  if (!subCategoryId || subCategoryId === 'all') return null;
  const defs = getSubCategoriesFor(category);
  for (const def of defs) {
    if (def.id === subCategoryId) return def.label;
    if (def.children) {
      const child = def.children.find((c) => c.id === subCategoryId);
      if (child) return `${def.label} › ${child.label}`;
    }
  }
  return null;
}

export function matchesSubCategory(product: ASCProduct, category: string, subCategoryId: string): boolean {
  if (!subCategoryId || subCategoryId === 'all') return true;
  const found = findSubCategoryDef(category, subCategoryId);
  return found ? found.match(product) : true;
}
