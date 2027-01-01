'use client';

import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Heart,
  Eye,
  ExternalLink,
  Star,
  ShoppingBag,
  Sparkles,
  ChevronDown,
  RotateCcw,
  Store,
} from 'lucide-react';
import { ASCProduct, getProductMuse } from '@/data/asc-products';
import {
  SIDEBAR_CATEGORIES,
  getSubCategoriesFor,
  getSubCategoryBreadcrumb,
  matchesMainCategory,
  MAIN_CATEGORY_LABELS,
} from '@/data/asc-subcategories';
import { MixMatchSection } from '@/components/asc/MixMatchSection';
import { trackAffiliateClick } from '@/lib/analytics';
import {
  useLanguage,
  translateCategoryLabel,
  translateProductCategoryLabel,
  translateSubCategoryLabel,
  localizeMetaText,
} from '@/lib/i18n';

export type PlatformFilterId = 'all' | 'shopee' | 'amazon' | 'aliexpress';

interface CatalogSectionProps {
  products: ASCProduct[];
  allCatalogProducts: ASCProduct[];
  activePlatform?: PlatformFilterId;
  onSelectPlatform?: (platform: PlatformFilterId) => void;
  platformCounts?: Record<PlatformFilterId, number>;
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  activeSubCategory: string;
  onSelectSubCategory: (sub: string) => void;
  activeTab?: 'catalog' | 'mix-match';
  onSelectTab?: (tab: 'catalog' | 'mix-match') => void;
  mixMatchMuse?: 'all' | 'lala' | 'erika';
  onOpenProductById?: (productId: string) => void;
  onOpenDetail: (product: ASCProduct, view?: 'product' | 'look') => void;
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
}

const INITIAL_BATCH_SIZE = 24;
const LOAD_MORE_BATCH_SIZE = 24;

function PinterestLogoIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 0a12 12 0 0 0-4.37 23.18c-.06-.98-.12-2.5.02-3.58l.75-3.18s-.19-.38-.19-.94c0-.88.51-1.54 1.15-1.54.54 0 .8.4.8.89 0 .55-.35 1.37-.53 2.13-.15.63.32 1.15.94 1.15 1.13 0 2-.19 2-2.9 0-1.52-1.09-2.58-2.65-2.58-1.8 0-2.87 1.35-2.87 2.75 0 .55.21 1.13.48 1.45.05.06.06.12.04.18l-.18.73c-.03.11-.1.15-.22.1-1.03-.48-1.68-2-1.68-3.21 0-2.61 1.9-5.01 5.47-5.01 2.87 0 5.1 2.05 5.1 4.78 0 2.85-1.8 5.15-4.3 5.15-.84 0-1.63-.44-1.9-.96l-.52 1.97c-.19.72-.7 1.62-1.04 2.17A12 12 0 1 0 12 0z" />
    </svg>
  );
}

interface CatalogProductCardProps {
  product: ASCProduct;
  isWishlisted: boolean;
  lang: 'id' | 'en';
  isEn: boolean;
  onOpenDetail: (product: ASCProduct, view?: 'product' | 'look') => void;
  onToggleWishlist: (productId: string) => void;
}

const CatalogProductCard = memo(function CatalogProductCard({
  product,
  isWishlisted,
  lang,
  isEn,
  onOpenDetail,
  onToggleWishlist,
}: CatalogProductCardProps) {
  const muse = getProductMuse(product);

  return (
    <div className="olive-cream-card rounded-2xl overflow-hidden flex flex-col group bg-white">
      {/* Image Container with Badges — Full 9:16 Amazon-style Protected */}
      <div
        className="relative aspect-[9/16] w-full overflow-hidden bg-white border-b border-[#f0eae0] img-protected cursor-pointer"
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        onClick={() => onOpenDetail(product, 'product')}
      >
        <img
          src={product.image}
          alt={product.name}
          draggable={false}
          decoding="async"
          className="w-full h-full object-contain object-center pointer-events-none select-none transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 pointer-events-none">
          {product.badge && (
            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-semibold tracking-wider uppercase bg-white/95 backdrop-blur-md border border-[#cdd8be] text-[#3e4a2d] shadow-2xs truncate max-w-[52%]">
              {product.badge}
            </span>
          )}
          {muse === 'both' ? (
            <span className="ml-auto px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-semibold tracking-wider uppercase bg-gradient-to-r from-[#4a5438] to-[#5c7862] text-white flex items-center gap-1 shadow-2xs shrink-0">
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              Lala &amp; Erika
            </span>
          ) : muse === 'erika' ? (
            <span className="ml-auto px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-semibold tracking-wider uppercase bg-[#5c7862] text-white flex items-center gap-1 shadow-2xs shrink-0">
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              Erika Pick
            </span>
          ) : product.isLalaPick ? (
            <span className="ml-auto px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-semibold tracking-wider uppercase bg-[#4a5438] text-white flex items-center gap-1 shadow-2xs shrink-0">
              <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-white" />
              Lala Pick
            </span>
          ) : null}
        </div>

        {/* Quick Action Overlay on Hover (Desktop Only — mencegah kepencet Love tidak sengaja di HP) */}
        <div className="hidden sm:flex pointer-events-none group-hover:pointer-events-auto absolute inset-0 bg-[#252b20]/30 opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center gap-3 p-4">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(product, 'product');
            }}
            className="px-4 py-2.5 rounded-full bg-white hover:bg-[#f6f2eb] text-[#2c3420] text-xs font-medium tracking-wider uppercase flex items-center gap-1.5 border border-white/80 transition-all cursor-pointer shadow-md"
          >
            <Eye className="w-3.5 h-3.5 text-[#4a5438]" />
            <span>{isEn ? 'View Details' : 'Lihat Detail'}</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            className={`p-2.5 rounded-full backdrop-blur-md transition-all cursor-pointer shadow-md ${
              isWishlisted
                ? 'bg-[#8c4b57] text-white'
                : 'bg-white text-[#4d5541] hover:text-[#8c4b57]'
            }`}
            title={isEn ? 'Save to Wishlist' : 'Simpan ke Wishlist'}
          >
            <Heart className="w-4 h-4 fill-current" />
          </button>
        </div>

        {/* Full Look Pill: Pinterest Pin vs Exclusive In-Shop Full Look */}
        {product.pinterestPinId ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(product, 'look');
            }}
            className="absolute bottom-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 hover:bg-white text-[#24291e] border border-[#e5dcce] shadow-sm text-[10px] font-semibold tracking-wide transition-all cursor-pointer"
            title={
              isEn
                ? 'View Full Look inspiration from @asclala inside the shop'
                : 'Lihat inspirasi Full Look dari Pin @asclala di dalam web'
            }
          >
            <PinterestLogoIcon className="w-3.5 h-3.5 text-[#E60023] shrink-0" />
            <span>Full Look • @asclala</span>
          </button>
        ) : product.fullLookImage ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(product, 'look');
            }}
            className="absolute bottom-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#24291e]/90 hover:bg-[#24291e] text-white border border-white/25 backdrop-blur-xs shadow-sm text-[10px] font-semibold tracking-wide transition-all cursor-pointer"
            title={
              isEn
                ? 'View Exclusive Full Look inside ASC Shop'
                : 'Lihat inspirasi Full Look Eksklusif di dalam toko'
            }
          >
            <Sparkles className="w-3 h-3 text-[#d9e5c5] shrink-0" />
            <span>{isEn ? 'Full Look • Exclusive' : 'Full Look • Eksklusif'}</span>
          </button>
        ) : null}
      </div>

      {/* Card Content */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5 bg-white">
        <div>
          <div className="flex items-center justify-between gap-1 text-[10px] mb-1">
            <span className="text-[9px] sm:text-[10px] tracking-[0.16em] uppercase text-[#616e49] font-bold">
              {translateProductCategoryLabel(product.categoryLabel, lang)}
            </span>
            <div className="flex items-center gap-1 flex-wrap justify-end">
              {product.sizes && (
                <span className="text-[9px] font-medium text-[#4a5438] bg-[#f0f4ea] px-1.5 py-0.5 rounded border border-[#d6e0c7] truncate max-w-[115px]">
                  {localizeMetaText(product.sizes, lang)}
                </span>
              )}
            </div>
          </div>

          <h3
            onClick={() => onOpenDetail(product)}
            className="font-serif-luxury text-sm sm:text-base text-[#24291e] font-medium hover:text-[#4a5438] transition-colors cursor-pointer mt-0.5 line-clamp-2 leading-snug"
          >
            {product.name}
          </h3>
          <p className="text-[11px] sm:text-xs text-[#636c58] line-clamp-2 mt-1 font-light leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Affiliate Store Link */}
        <div className="pt-2 border-t border-[#ede5d8] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 flex-wrap">
              {product.platforms?.map((plat) => (
                <span
                  key={plat}
                  className={`text-[9px] sm:text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                    plat === 'shopee'
                      ? 'bg-[#fff5f2] border-[#fcd8cf] text-[#e04523]'
                      : plat === 'amazon'
                      ? 'bg-[#fff8eb] border-[#f4d7a1] text-[#b45309]'
                      : plat === 'aliexpress'
                      ? 'bg-[#fff3f0] border-[#f9c9bf] text-[#d9381e]'
                      : 'bg-[#f4f4f4] border-[#d8d8d8] text-[#1a1a1a]'
                  }`}
                >
                  {plat === 'shopee'
                    ? 'Shopee'
                    : plat === 'amazon'
                    ? 'Amazon'
                    : plat === 'aliexpress'
                    ? 'AliExpress'
                    : 'TikTok Shop'}
                </span>
              ))}
            </div>
            <span className="text-[10px] sm:text-[11px] text-[#717a66]">
              {isEn ? 'Check price & deals' : 'Cek harga & promo'}
            </span>
          </div>

          {/* Direct Affiliate Shop Button (+ Tombol Love Jelas Khusus HP) */}
          <div className="flex items-center gap-1.5">
            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackAffiliateClick({
                  id: product.id,
                  name: product.name,
                  category: product.categoryLabel,
                  marketplace: product.marketplaceName,
                  url: product.affiliateUrl,
                  source: 'catalog_card',
                })
              }
              className="flex-1 flex items-center justify-center gap-1.5 bg-[#4a5438] hover:bg-[#3b442b] text-white text-[11px] sm:text-xs font-medium tracking-wider uppercase py-2 sm:py-2.5 px-2.5 rounded-xl transition-all cursor-pointer shadow-2xs whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>
                {product.marketplaceName === 'Amazon'
                  ? isEn
                    ? 'Shop on Amazon'
                    : 'Cek di Amazon'
                  : product.marketplaceName === 'AliExpress'
                  ? isEn
                    ? 'Shop on AliExpress'
                    : 'Cek di AliExpress'
                  : product.marketplaceName === 'Shopee'
                  ? isEn
                    ? 'Shop on Shopee'
                    : 'Cek di Shopee'
                  : isEn
                  ? 'View Store'
                  : 'Cek di Toko'}
              </span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className={`sm:hidden shrink-0 p-2 rounded-xl border transition-all cursor-pointer ${
                isWishlisted
                  ? 'bg-[#8c4b57] border-[#8c4b57] text-white'
                  : 'bg-white border-[#ded5c6] text-[#4d5541] active:text-[#8c4b57]'
              }`}
              aria-label={isWishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
              title={isWishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

export function CatalogSection({
  products,
  allCatalogProducts,
  activePlatform = 'all',
  onSelectPlatform,
  platformCounts,
  activeCategory,
  onSelectCategory,
  activeSubCategory,
  onSelectSubCategory,
  activeTab = 'catalog',
  onSelectTab,
  mixMatchMuse = 'all',
  onOpenProductById,
  onOpenDetail,
  wishlist,
  onToggleWishlist,
}: CatalogSectionProps) {
  const { lang, isEn } = useLanguage();
  const storeOptions: {
    id: PlatformFilterId;
    label: string;
    shortLabel: string;
    region: string;
    dotClass: string;
    activeClass: string;
    badgeClass: string;
  }[] = [
    {
      id: 'all',
      label: isEn ? 'All Stores' : 'Semua Toko',
      shortLabel: isEn ? 'All' : 'Semua',
      region: 'All',
      dotClass: 'bg-[#4a5438]',
      activeClass: 'bg-[#4a5438] text-white font-semibold shadow-2xs',
      badgeClass: 'bg-[#eef3e6] text-[#2c3420] border-[#cdd8be]',
    },
    {
      id: 'shopee',
      label: 'Shopee',
      shortLabel: 'Shopee',
      region: 'ID',
      dotClass: 'bg-[#ee4d2d]',
      activeClass: 'bg-[#d94826] text-white font-semibold shadow-2xs',
      badgeClass: 'bg-[#fff5f2] text-[#d94826] border-[#fcd8cf]',
    },
    {
      id: 'amazon',
      label: 'Amazon',
      shortLabel: 'Amazon',
      region: 'US/Global',
      dotClass: 'bg-[#f59e0b]',
      activeClass: 'bg-[#232f3e] text-white font-semibold shadow-2xs',
      badgeClass: 'bg-[#fff8eb] text-[#b45309] border-[#f4d7a1]',
    },
    {
      id: 'aliexpress',
      label: 'AliExpress',
      shortLabel: 'AliExpress',
      region: 'Global',
      dotClass: 'bg-[#e62e04]',
      activeClass: 'bg-[#c92a1d] text-white font-semibold shadow-2xs',
      badgeClass: 'bg-[#fff3f0] text-[#c92a1d] border-[#f9c9bf]',
    },
  ];

  const activeStoreOption = storeOptions.find((s) => s.id === activePlatform) || storeOptions[0];
  // Single open accordion dropdown in the sticky sidebar (auto-closes previous when switching category)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  // Single open nested silhouette group inside a category (e.g. Rok vs Celana inside Bottoms)
  const [openSubGroup, setOpenSubGroup] = useState<string | null>(null);

  // Progressive batch rendering (auto-resets synchronously to INITIAL_BATCH_SIZE whenever `products` changes)
  const [batchState, setBatchState] = useState<{ list: ASCProduct[]; count: number }>({
    list: products,
    count: INITIAL_BATCH_SIZE,
  });
  const visibleCount = batchState.list === products ? batchState.count : INITIAL_BATCH_SIZE;
  const visibleProducts = useMemo(
    () => products.slice(0, visibleCount),
    [products, visibleCount]
  );
  const hasMore = visibleCount < products.length;
  const remainingCount = Math.max(0, products.length - visibleCount);
  const wishlistSet = useMemo(() => new Set(wishlist), [wishlist]);

  const loadMoreProducts = useCallback(() => {
    setBatchState((prev) => {
      const current = prev.list === products ? prev.count : INITIAL_BATCH_SIZE;
      if (current >= products.length) return prev;
      return {
        list: products,
        count: Math.min(current + LOAD_MORE_BATCH_SIZE, products.length),
      };
    });
  }, [products]);

  const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hasMore) return;
    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadMoreProducts();
        }
      },
      { rootMargin: '900px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, visibleCount, loadMoreProducts]);

  useEffect(() => {
    if (getSubCategoriesFor(activeCategory).length > 0) {
      setOpenDropdown(activeCategory);
    } else {
      setOpenDropdown(null);
    }
    setOpenSubGroup(null);
  }, [activeCategory]);

  // Keep nested silhouette group open if activeSubCategory is a group or one of its children
  useEffect(() => {
    const subs = getSubCategoriesFor(activeCategory);
    for (const sub of subs) {
      if (sub.children && (sub.id === activeSubCategory || sub.children.some((c) => c.id === activeSubCategory))) {
        setOpenSubGroup(sub.id);
        return;
      }
    }
  }, [activeCategory, activeSubCategory]);

  const rawCategoryLabel = MAIN_CATEGORY_LABELS[activeCategory] || activeCategory;
  const activeCategoryLabel = translateCategoryLabel(activeCategory, rawCategoryLabel, lang);

  // Precompute counts per 8 sidebar categories, their dropdowns, and nested silhouette children
  const sidebarData = useMemo(() => {
    return SIDEBAR_CATEGORIES.map((cat) => {
      const catItems = allCatalogProducts.filter((p) => matchesMainCategory(p, cat.id));

      const subDefs = cat.id === 'all' ? [] : getSubCategoriesFor(cat.id);
      const subItems = subDefs
        .map((sub) => {
          const children = (sub.children || [])
            .map((child) => ({
              ...child,
              displayLabel: translateSubCategoryLabel(child.id, child.label, lang),
              count: catItems.filter(child.match).length,
            }))
            .filter((child) => child.count > 0 || child.alwaysShow);

          return {
            ...sub,
            displayLabel: translateSubCategoryLabel(sub.id, sub.label, lang),
            count: catItems.filter(sub.match).length,
            children,
          };
        })
        .filter((sub) => sub.count > 0 || sub.alwaysShow);

      return {
        ...cat,
        displayLabel: translateCategoryLabel(cat.id, cat.label, lang),
        count: catItems.length,
        subItems,
      };
    });
  }, [allCatalogProducts, lang]);

  const activeSubLabel = useMemo(() => {
    const raw = getSubCategoryBreadcrumb(activeCategory, activeSubCategory);
    if (!raw || lang === 'id') return raw;
    const defs = getSubCategoriesFor(activeCategory);
    for (const def of defs) {
      if (def.id === activeSubCategory) {
        return translateSubCategoryLabel(def.id, def.label, lang);
      }
      if (def.children) {
        const child = def.children.find((c) => c.id === activeSubCategory);
        if (child) {
          return `${translateSubCategoryLabel(def.id, def.label, lang)} › ${translateSubCategoryLabel(child.id, child.label, lang)}`;
        }
      }
    }
    return raw;
  }, [activeCategory, activeSubCategory, lang]);

  // Gently scroll back to the top of catalog if visitor had scrolled deep down
  const scrollCatalogIntoViewIfScrolledPast = () => {
    const el = document.getElementById('catalog-grid-top');
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < 84) {
      const targetY = window.scrollY + rect.top - 96;
      window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
    }
  };

  const handleSidebarCategoryClick = (catId: string, hasSubItems: boolean) => {
    if (catId === 'all') {
      onSelectCategory('all');
      setOpenDropdown(null);
      scrollCatalogIntoViewIfScrolledPast();
      return;
    }

    if (activeCategory === catId) {
      if (activeSubCategory !== 'all') {
        onSelectSubCategory('all');
        setOpenDropdown(catId);
        scrollCatalogIntoViewIfScrolledPast();
      } else if (hasSubItems) {
        setOpenDropdown((prev) => (prev === catId ? null : catId));
      }
      return;
    }

    // Switching to a new category: auto-close previous dropdown & auto-open new dropdown
    onSelectCategory(catId);
    setOpenDropdown(hasSubItems ? catId : null);
    scrollCatalogIntoViewIfScrolledPast();
  };

  const handleSidebarSubClick = (catId: string, subId: string, hasChildren = false) => {
    if (activeCategory !== catId) {
      onSelectCategory(catId);
    }
    if (hasChildren) {
      if (activeSubCategory === subId) {
        setOpenSubGroup((prev) => (prev === subId ? null : subId));
      } else {
        onSelectSubCategory(subId);
        setOpenSubGroup(subId);
      }
    } else {
      onSelectSubCategory(subId);
      // Close nested silhouette group when selecting a sibling without children (e.g. Jeans or Semua Bottoms)
      const parentSubs = getSubCategoriesFor(catId);
      const isChildOfOpen = parentSubs.some(
        (s) => s.id === openSubGroup && s.children?.some((c) => c.id === subId)
      );
      if (!isChildOfOpen) {
        setOpenSubGroup(null);
      }
    }
    scrollCatalogIntoViewIfScrolledPast();
  };

  return (
    <section id="catalog-section" className="w-full py-10 lg:py-16 bg-[#fbf9f5] relative">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        {/* Clean Minimalist Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-5 px-2">
          <p className="text-xs font-bold tracking-[0.25em] text-[#55623f] uppercase">
            {isEn ? 'Curated Modest Fashion' : 'Inspirasi Belanja Modis'}
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif-luxury font-medium text-[#24291e]">
            {isEn ? (
              <>
                <span className="italic font-normal text-[#4a5438]">Lala &amp; Erika Picks</span> Catalog
              </>
            ) : (
              <>
                Katalog <span className="italic font-normal text-[#4a5438]">Lala &amp; Erika Picks</span>
              </>
            )}
          </h2>
          <p className="text-[#5f6655] text-xs sm:text-sm">
            {isEn
              ? 'Curated modest elegance by Lala & casual chic by Erika from Amazon, AliExpress & Shopee'
              : 'Rekomendasi busana elegan ala Lala & kasual chic ala Erika dari Shopee, Amazon & AliExpress'}
          </p>
        </div>

        {/* Clean 2-Mode Switcher: Hanya Semua Gaya & Mix & Match */}
        {onSelectTab && (
          <div className="flex flex-col items-center gap-2 mb-6 sm:mb-8">
            <div className="inline-flex items-center p-1 rounded-full bg-[#f1ebe0] border border-[#e2d9c9] shadow-2xs">
              <button
                type="button"
                onClick={() => {
                  onSelectTab('catalog');
                  if (activeTab === 'catalog' && (activeCategory !== 'all' || activeSubCategory !== 'all')) {
                    onSelectCategory('all');
                  }
                }}
                className={`px-5 py-1.5 rounded-full text-[11px] font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                  activeTab === 'catalog'
                    ? 'bg-[#4a5438] text-white shadow-xs'
                    : 'text-[#4d5541] hover:text-[#24291e]'
                }`}
              >
                {isEn ? 'All Styles' : 'Semua Gaya'}
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('mix-match')}
                className={`px-5 py-1.5 rounded-full text-[11px] font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                  activeTab === 'mix-match'
                    ? 'bg-[#2c3420] text-white shadow-xs'
                    : 'text-[#4d5541] hover:text-[#24291e]'
                }`}
              >
                ❖ Mix &amp; Match
              </button>
            </div>
          </div>
        )}

        {activeTab === 'mix-match' ? (
          <MixMatchSection
            initialMuse={mixMatchMuse}
            onSelectCategory={(cat) => {
              if (onSelectTab) onSelectTab('catalog');
              onSelectCategory(cat);
            }}
            onOpenProductById={onOpenProductById}
            onBackToCatalog={() => {
              if (onSelectTab) onSelectTab('catalog');
            }}
          />
        ) : (
          <div id="catalog-grid-top" className="flex items-start gap-2.5 sm:gap-5 lg:gap-6">
            {/* MENU KEDUA: Sticky Sidebar Kiri (Pengelompokan Toko Online + 8 Kategori Accordion) */}
            <aside
              aria-label="Navigasi Toko Online, Kategori & Sub-Kategori"
              className="sticky top-[88px] self-start w-[108px] sm:w-[164px] md:w-[218px] lg:w-[234px] shrink-0 max-h-[calc(100vh-6.25rem)] overflow-y-auto bg-white/95 backdrop-blur-xs border border-[#e7dfd3] rounded-2xl p-1.5 sm:p-2.5 shadow-2xs"
            >
              {/* Pengelompokan Toko Online (Shopee / Amazon / AliExpress) */}
              {onSelectPlatform && (
                <div className="pb-2.5 mb-2.5 border-b border-[#ebe3d6]">
                  <div className="px-1.5 sm:px-2 pt-0.5 pb-1.5 mb-1 flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold tracking-[0.14em] uppercase text-[#616e49]">
                      <Store className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                      <span className="hidden sm:inline">Toko / Store</span>
                      <span className="sm:hidden">Store</span>
                    </span>
                  </div>
                  <div className="space-y-1">
                    {storeOptions.map((store) => {
                      const isStoreActive = activePlatform === store.id;
                      const count = platformCounts?.[store.id];
                      return (
                        <button
                          key={store.id}
                          type="button"
                          onClick={() => {
                            onSelectPlatform(store.id);
                            setOpenDropdown(null);
                            scrollCatalogIntoViewIfScrolledPast();
                          }}
                          className={`w-full flex items-center justify-between gap-1 px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-xl text-left transition-all cursor-pointer ${
                            isStoreActive
                              ? store.activeClass
                              : 'text-[#3f4734] bg-[#faf7f2] hover:bg-[#f2ece1] font-medium border border-[#eee6d9]'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                isStoreActive ? 'bg-white' : store.dotClass
                              }`}
                            />
                            <span className="text-[10.5px] sm:text-xs leading-tight truncate">
                              <span className="sm:hidden">{store.shortLabel}</span>
                              <span className="hidden sm:inline">{store.label}</span>
                            </span>
                          </span>
                          <span className="flex items-center gap-1 shrink-0">
                            {store.id !== 'all' && (
                              <span
                                className={`hidden lg:inline text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${
                                  isStoreActive
                                    ? 'bg-white/20 text-white'
                                    : 'bg-white text-[#6d7660] border border-[#e6dfd2]'
                                }`}
                              >
                                {store.region}
                              </span>
                            )}
                            {typeof count === 'number' && (
                              <span
                                className={`hidden md:inline text-[10px] px-1.5 py-0.2 rounded-full ${
                                  isStoreActive
                                    ? 'bg-white/20 text-white'
                                    : 'bg-white text-[#6d7660]'
                                }`}
                              >
                                {count}
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="px-1.5 sm:px-2 pt-0.5 pb-2 mb-1 border-b border-[#f0eae0] flex items-center justify-between">
                <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.16em] uppercase text-[#616e49]">
                  {isEn ? 'Categories' : 'Kategori'}
                </span>
                <span className="hidden sm:inline text-[10px] text-[#8a927d] font-medium">
                  {allCatalogProducts.length}
                </span>
              </div>

              <nav className="space-y-0.5">
                {sidebarData.map((cat) => {
                  const isCatActive = activeCategory === cat.id;
                  const isOpen = openDropdown === cat.id && cat.subItems.length > 0;
                  const hasSub = cat.subItems.length > 0;

                  return (
                    <div key={cat.id}>
                      <button
                        type="button"
                        onClick={() => handleSidebarCategoryClick(cat.id, hasSub)}
                        className={`w-full flex items-center justify-between gap-1 px-2 sm:px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer ${
                          isCatActive
                            ? 'bg-[#4a5438] text-white font-semibold shadow-2xs'
                            : 'text-[#3f4734] hover:bg-[#f4eee4] font-medium'
                        }`}
                      >
                        <span className="text-[11px] sm:text-xs leading-tight truncate">
                          {cat.displayLabel}
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          <span
                            className={`hidden md:inline text-[10px] px-1.5 py-0.2 rounded-full ${
                              isCatActive
                                ? 'bg-white/20 text-white'
                                : 'bg-[#f3ede2] text-[#6d7660]'
                            }`}
                          >
                            {cat.count}
                          </span>
                          {hasSub && (
                            <ChevronDown
                              className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                              } ${isCatActive ? 'text-white/90' : 'text-[#879179]'}`}
                            />
                          )}
                        </span>
                      </button>

                      {/* Accordion Dropdown Sub-Kategori */}
                      {isOpen && (
                        <div className="mt-1 mb-1.5 ml-1.5 sm:ml-2.5 pl-1.5 sm:pl-2.5 border-l-2 border-[#d6e0c7] space-y-0.5">
                          <button
                            type="button"
                            onClick={() => handleSidebarSubClick(cat.id, 'all')}
                            className={`w-full flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg text-left text-[10px] sm:text-[11px] transition-colors cursor-pointer ${
                              isCatActive && activeSubCategory === 'all'
                                ? 'bg-[#eef3e6] text-[#2c3420] font-bold'
                                : 'text-[#5b6450] hover:bg-[#f7f3ec] hover:text-[#24291e]'
                            }`}
                          >
                            <span className="leading-snug">
                              {isEn ? `All ${cat.displayLabel}` : `Semua ${cat.displayLabel}`}
                            </span>
                            <span className="hidden sm:inline text-[9px] text-[#7c856f]">
                              {cat.count}
                            </span>
                          </button>

                          {cat.subItems.map((sub) => {
                            const hasChildren = sub.children && sub.children.length > 0;
                            const isSubActive = isCatActive && activeSubCategory === sub.id;
                            const isChildActive =
                              isCatActive && Boolean(sub.children?.some((c) => c.id === activeSubCategory));
                            const isGroupOpen = openSubGroup === sub.id && hasChildren;

                            return (
                              <div key={sub.id}>
                                <button
                                  type="button"
                                  onClick={() => handleSidebarSubClick(cat.id, sub.id, hasChildren)}
                                  className={`w-full flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg text-left text-[10px] sm:text-[11px] transition-colors cursor-pointer ${
                                    isSubActive || isChildActive
                                      ? 'bg-[#eef3e6] text-[#2c3420] font-bold'
                                      : 'text-[#5b6450] hover:bg-[#f7f3ec] hover:text-[#24291e]'
                                  }`}
                                >
                                  <span className="leading-snug">{sub.displayLabel}</span>
                                  <span className="flex items-center gap-1 shrink-0">
                                    <span className="hidden sm:inline text-[9px] text-[#7c856f]">
                                      {sub.count}
                                    </span>
                                    {hasChildren && (
                                      <ChevronDown
                                        className={`w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#7c856f] transition-transform duration-200 ${
                                          isGroupOpen ? 'rotate-180' : ''
                                        }`}
                                      />
                                    )}
                                  </span>
                                </button>

                                {/* Nested Silhouette Dropdown (e.g., Bottoms -> Rok -> Plisket, A-Line & Flare, Susun & Layer, Span & Lurus) */}
                                {isGroupOpen && (
                                  <div className="mt-0.5 mb-1 ml-1.5 sm:ml-2 pl-1.5 sm:pl-2 border-l border-dashed border-[#c7d3b5] space-y-0.5">
                                    {sub.children.map((child) => {
                                      const isNestedActive = isCatActive && activeSubCategory === child.id;
                                      return (
                                        <button
                                          key={child.id}
                                          type="button"
                                          onClick={() => handleSidebarSubClick(cat.id, child.id, false)}
                                          className={`w-full flex items-center justify-between gap-1 px-1.5 sm:px-2 py-1 rounded-md text-left text-[9.5px] sm:text-[10.5px] transition-colors cursor-pointer ${
                                            isNestedActive
                                              ? 'bg-[#4a5438]/12 text-[#24291e] font-bold'
                                              : 'text-[#66705b] hover:bg-[#f7f3ec] hover:text-[#24291e]'
                                          }`}
                                        >
                                          <span className="leading-snug">{child.displayLabel}</span>
                                          <span className="hidden sm:inline text-[9px] text-[#8a927d]">
                                            {child.count}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </aside>

            {/* KANAN: Status Filter Aktif + Grid Preview Barang */}
            <div className="flex-1 min-w-0">
              {/* Active Filter Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4 px-3 py-2 rounded-xl bg-white/90 border border-[#ebe3d6]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs">
                  {activePlatform !== 'all' && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${activeStoreOption.badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${activeStoreOption.dotClass}`} />
                      <span>
                        {activeStoreOption.label} ({activeStoreOption.region})
                      </span>
                    </span>
                  )}
                  <span className="font-semibold text-[#2c3420]">
                    {activeCategoryLabel}
                    {activeSubLabel ? (
                      <span className="text-[#55623f]"> › {activeSubLabel}</span>
                    ) : null}
                  </span>
                  <span className="text-[#c8c0b2]">•</span>
                  <span className="text-[#68715d]">
                    {products.length} {isEn ? (products.length === 1 ? 'item' : 'items') : 'produk'}
                  </span>
                </div>

                {(activePlatform !== 'all' || activeCategory !== 'all' || activeSubCategory !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      if (activeSubCategory !== 'all') {
                        onSelectSubCategory('all');
                      } else if (activeCategory !== 'all') {
                        onSelectCategory('all');
                      } else if (onSelectPlatform) {
                        onSelectPlatform('all');
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f4eee4] hover:bg-[#e8dfcf] text-[10px] font-semibold uppercase tracking-wider text-[#3f4a2e] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>
                      {activeSubCategory !== 'all'
                        ? `${isEn ? 'All' : 'Semua'} ${activeCategoryLabel}`
                        : activeCategory !== 'all'
                        ? `${isEn ? 'All' : 'Semua'} ${activePlatform !== 'all' ? activeStoreOption.label : ''}`.trim()
                        : isEn
                        ? 'All Stores'
                        : 'Semua Toko'}
                    </span>
                  </button>
                )}
              </div>

              {/* Product Grid */}
              {products.length === 0 ? (
                <div className="text-center py-16 px-4 max-w-md mx-auto space-y-4 bg-white rounded-2xl border border-[#ebe3d6]">
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#f0f4ea] flex items-center justify-center text-[#55623f] border border-[#dce5d2]">
                    <Sparkles className="w-5 h-5 text-[#6c7853]" />
                  </div>
                  <p className="text-lg font-serif-luxury font-medium text-[#24281e]">
                    {activePlatform !== 'all'
                      ? isEn
                        ? `No ${activeStoreOption.label} Items in This Category Yet`
                        : `Belum Ada Produk ${activeStoreOption.label} di Kategori Ini`
                      : isEn
                      ? 'No Matching Items Found'
                      : 'Belum Ada Produk yang Cocok'}
                  </p>
                  <p className="text-xs text-[#717a66] leading-relaxed">
                    {activePlatform !== 'all'
                      ? isEn
                        ? `We are currently curating ${activeStoreOption.label} picks for this category. Browse all ${activeStoreOption.label} items or switch store.`
                        : `Koleksi ${activeStoreOption.label} untuk kategori ini sedang kami kurasi. Kamu bisa lihat semua koleksi ${activeStoreOption.label} atau ganti toko.`
                      : isEn
                      ? 'Please choose another category or subcategory on the left, or view all collections.'
                      : 'Silakan pilih kategori atau sub-kategori lainnya di samping, atau tampilkan semua koleksi.'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    {activePlatform !== 'all' && activeCategory !== 'all' && (
                      <button
                        type="button"
                        onClick={() => onSelectCategory('all')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#4a5438] hover:bg-[#3b442b] text-white text-xs font-medium tracking-wider uppercase transition-all cursor-pointer shadow-2xs"
                      >
                        <span>
                          {isEn ? `View All ${activeStoreOption.label}` : `Lihat Semua ${activeStoreOption.label}`}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectPlatform) onSelectPlatform('all');
                        onSelectCategory('all');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#f4eee4] hover:bg-[#e8dfcf] text-[#2c3420] text-xs font-medium tracking-wider uppercase transition-all cursor-pointer"
                    >
                      <span>{isEn ? 'All Stores' : 'Semua Toko'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
                    {visibleProducts.map((product) => (
                      <CatalogProductCard
                        key={product.id}
                        product={product}
                        isWishlisted={wishlistSet.has(product.id)}
                        lang={lang}
                        isEn={isEn}
                        onOpenDetail={onOpenDetail}
                        onToggleWishlist={onToggleWishlist}
                      />
                    ))}
                  </div>

                  {/* Auto-load Sentinel + Subtle Batch Footer */}
                  {hasMore ? (
                    <div
                      ref={loadMoreSentinelRef}
                      className="mt-8 flex flex-col items-center justify-center gap-2.5 py-4"
                    >
                      <p className="text-[11px] sm:text-xs text-[#717a66]">
                        {isEn
                          ? `Showing ${visibleProducts.length} of ${products.length} items`
                          : `Menampilkan ${visibleProducts.length} dari ${products.length} produk`}
                      </p>
                      <button
                        type="button"
                        onClick={loadMoreProducts}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-[#f4eee4] text-[#2c3420] border border-[#dcd3c4] text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer shadow-2xs"
                      >
                        <span>
                          {isEn
                            ? `Load More (+${Math.min(LOAD_MORE_BATCH_SIZE, remainingCount)})`
                            : `Muat Lebih Banyak (+${Math.min(LOAD_MORE_BATCH_SIZE, remainingCount)})`}
                        </span>
                      </button>
                    </div>
                  ) : products.length > INITIAL_BATCH_SIZE ? (
                    <div className="mt-8 text-center py-3">
                      <p className="text-[11px] text-[#8a927d]">
                        {isEn
                          ? `All ${products.length} curated items displayed`
                          : `Semua ${products.length} produk pilihan telah ditampilkan`}
                      </p>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
