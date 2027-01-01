'use client';

import React, { useState, useMemo, useEffect, useCallback, useDeferredValue, useTransition } from 'react';
import { Navbar } from '@/components/asc/Navbar';
import { BannerCarousel } from '@/components/asc/BannerCarousel';
import { CatalogSection } from '@/components/asc/CatalogSection';
import { EytverseStrip } from '@/components/asc/EytverseStrip';
import { Footer } from '@/components/asc/Footer';
import { ProductDetailModal } from '@/components/asc/ProductDetailModal';
import { WishlistDrawer } from '@/components/asc/WishlistDrawer';
import { InfoModal, InfoModalType } from '@/components/asc/InfoModal';
import { usePwaInstall, PwaInstallUi } from '@/components/asc/PwaInstall';
import { ASC_PRODUCTS, ASCProduct } from '@/data/asc-products';
import { matchesMainCategory, matchesSubCategory } from '@/data/asc-subcategories';
import {
  trackViewProduct,
  trackWishlistToggle,
  trackCategoryFilter,
  trackTabSwitch,
} from '@/lib/analytics';

const PRODUCT_BY_ID = new Map(ASC_PRODUCTS.map((p) => [p.id, p]));

export default function Page() {
  const [activePlatform, setActivePlatform] = useState<'all' | 'shopee' | 'amazon' | 'aliexpress'>('all');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeSubCategory, setActiveSubCategory] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'catalog' | 'mix-match'>('catalog');
  const [mixMatchMuse, setMixMatchMuse] = useState<'all' | 'lala' | 'erika'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [, startFilterTransition] = useTransition();
  const [selectedProduct, setSelectedProduct] = useState<ASCProduct | null>(null);
  const [detailInitialView, setDetailInitialView] = useState<'product' | 'look'>('product');
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState<boolean>(false);
  const [infoModalType, setInfoModalType] = useState<InfoModalType>(null);
  const pwa = usePwaInstall();

  // Sync personal wishlist per visitor (localStorage) + across open tabs, and support deep-link URL params
  useEffect(() => {
    const validProductIds = new Set(ASC_PRODUCTS.map((p) => p.id));

    const loadPersonalWishlist = () => {
      try {
        const saved = localStorage.getItem('asc_wishlist');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const cleaned = Array.from(
              new Set(parsed.filter((id): id is string => typeof id === 'string' && validProductIds.has(id)))
            );
            setWishlist(cleaned);
            if (cleaned.length !== parsed.length) {
              localStorage.setItem('asc_wishlist', JSON.stringify(cleaned));
            }
          }
        } else {
          setWishlist([]);
        }
      } catch {
        setWishlist([]);
      }
    };

    loadPersonalWishlist();

    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === 'asc_wishlist') {
        loadPersonalWishlist();
      }
    };
    window.addEventListener('storage', handleStorageSync);

    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab')?.toLowerCase();
      const museParam = params.get('muse')?.toLowerCase();
      if (tabParam === 'mix-match' || tabParam === 'mixmatch') {
        setActiveTab('mix-match');
        if (museParam === 'erika' || museParam === 'lala') {
          setMixMatchMuse(museParam);
        }
      }
      const storeParam = (params.get('store') || params.get('platform'))?.toLowerCase();
      if (storeParam === 'shopee' || storeParam === 'amazon' || storeParam === 'aliexpress') {
        setActivePlatform(storeParam);
      }
      const catParam = params.get('category')?.toLowerCase();
      if (catParam === 'shopee' || catParam === 'amazon' || catParam === 'aliexpress') {
        setActivePlatform(catParam);
        setActiveCategory('all');
      } else if (catParam === 'gamis' || catParam === 'abaya') {
        setActiveCategory('one-piece');
        setActiveSubCategory(catParam);
      } else if (catParam) {
        setActiveCategory(catParam);
      }
      const subParam = params.get('sub')?.toLowerCase();
      if (subParam) {
        setActiveSubCategory(subParam);
      }
      const productId = params.get('product');
      const viewParam = params.get('view') === 'look' ? 'look' : 'product';
      if (productId) {
        const found = ASC_PRODUCTS.find((p) => p.id === productId);
        if (found) {
          setDetailInitialView(viewParam);
          setSelectedProduct(found);
        }
      } else if (tabParam === 'mix-match' || tabParam === 'mixmatch' || storeParam || catParam || subParam) {
        setTimeout(() => {
          const el = document.getElementById('catalog-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 350);
      }
    } catch {}

    return () => {
      window.removeEventListener('storage', handleStorageSync);
    };
  }, []);

  const handleOpenDetail = useCallback((product: ASCProduct, view: 'product' | 'look' = 'product') => {
    setDetailInitialView(view);
    setSelectedProduct(product);
    trackViewProduct(product, view);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('product', product.id);
      if (view === 'look') {
        url.searchParams.set('view', 'look');
      } else {
        url.searchParams.delete('view');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {}
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedProduct(null);
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('product') || url.searchParams.has('view')) {
        url.searchParams.delete('product');
        url.searchParams.delete('view');
        window.history.replaceState({}, '', url.pathname + (url.search ? url.search : ''));
      }
    } catch {}
  }, []);

  const handleToggleWishlist = useCallback((id: string) => {
    const product = PRODUCT_BY_ID.get(id);
    setWishlist((prev) => {
      const isRemoving = prev.includes(id);
      if (product) {
        trackWishlistToggle(product, isRemoving ? 'remove' : 'add');
      }
      const next = isRemoving ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('asc_wishlist', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  }, []);

  const handleRemoveWishlist = useCallback((id: string) => {
    const product = PRODUCT_BY_ID.get(id);
    if (product) {
      trackWishlistToggle(product, 'remove');
    }
    setWishlist((prev) => {
      const next = prev.filter((item) => item !== id);
      try {
        localStorage.setItem('asc_wishlist', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  }, []);

  // Products filtered only by Search (used for accurate Store counts in sidebar)
  const searchFilteredProducts = useMemo(() => {
    const q = deferredSearchQuery.toLowerCase().trim();
    if (!q) return ASC_PRODUCTS;
    return ASC_PRODUCTS.filter(
      (product) =>
        product.name.toLowerCase().includes(q) ||
        product.color.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.fabric.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q)
    );
  }, [deferredSearchQuery]);

  // Products filtered by active Online Store (Shopee / Amazon / AliExpress) + Search
  const platformFilteredProducts = useMemo(() => {
    if (activePlatform === 'all') return searchFilteredProducts;
    return searchFilteredProducts.filter((product) =>
      product.platforms.includes(activePlatform)
    );
  }, [searchFilteredProducts, activePlatform]);

  // Store counts for the sidebar Store switcher
  const platformCounts = useMemo(() => {
    return {
      all: searchFilteredProducts.length,
      shopee: searchFilteredProducts.filter((p) => p.platforms.includes('shopee')).length,
      amazon: searchFilteredProducts.filter((p) => p.platforms.includes('amazon')).length,
      aliexpress: searchFilteredProducts.filter((p) => p.platforms.includes('aliexpress')).length,
    };
  }, [searchFilteredProducts]);

  // Products filtered by Store + Main Category + Search
  const categoryFilteredProducts = useMemo(() => {
    return platformFilteredProducts.filter((product) =>
      matchesMainCategory(product, activeCategory)
    );
  }, [platformFilteredProducts, activeCategory]);

  // Products further filtered by active Sub-Category (Dropdown di Menu Kedua)
  const filteredProducts = useMemo(() => {
    return categoryFilteredProducts.filter((product) =>
      matchesSubCategory(product, activeCategory, activeSubCategory)
    );
  }, [categoryFilteredProducts, activeCategory, activeSubCategory]);

  const handleSelectPlatform = useCallback((platform: 'all' | 'shopee' | 'amazon' | 'aliexpress') => {
    startFilterTransition(() => {
      setActiveTab('catalog');
      setActivePlatform(platform);
      setActiveCategory('all');
      setActiveSubCategory('all');
    });
    trackCategoryFilter(`store:${platform}`, 'all');
  }, []);

  const handleSelectMainCategory = useCallback((cat: string) => {
    if (cat === 'shopee' || cat === 'amazon' || cat === 'aliexpress') {
      handleSelectPlatform(cat);
      return;
    }
    if (cat === 'gamis' || cat === 'abaya') {
      startFilterTransition(() => {
        setActiveTab('catalog');
        setActiveCategory('one-piece');
        setActiveSubCategory(cat);
      });
      trackCategoryFilter('one-piece', cat);
    } else {
      startFilterTransition(() => {
        setActiveTab('catalog');
        setActiveCategory(cat);
        setActiveSubCategory('all');
      });
      trackCategoryFilter(cat, 'all');
    }
  }, [handleSelectPlatform]);

  // Keep top 11-item Navbar active state synced when browsing Gamis / Abaya inside One Piece / Set
  const navbarActiveCategory =
    activeCategory === 'one-piece' && (activeSubCategory === 'gamis' || activeSubCategory === 'abaya')
      ? activeSubCategory
      : activeCategory;

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen bg-[#fbf9f5] text-[#24281e] flex flex-col selection:bg-[#e4ede0] selection:text-[#2d361f]">
      {/* 1. Header & Main Category Navigation */}
      <Navbar
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeCategory={navbarActiveCategory}
        onSelectCategory={(cat) => {
          handleSelectMainCategory(cat);
          scrollToCatalog();
        }}
        isAppInstalled={pwa.isInstalled}
        onInstallApp={pwa.triggerInstall}
      />

      {/* 2. Banner Berjalan / Slider Horizontal (Langsung di paling atas dengan Logo ASC terintegrasi) */}
      <BannerCarousel
        onSelectCategory={(cat) => {
          handleSelectMainCategory(cat);
          scrollToCatalog();
        }}
        onOpenMixMatch={(muse) => {
          setMixMatchMuse(muse);
          setActiveTab('mix-match');
          scrollToCatalog();
        }}
      />

      {/* 3. Katalog Belanja Terkurasi (Sticky Sidebar Menu Kedua) & Mix & Match Studio */}
      <CatalogSection
        products={filteredProducts}
        allCatalogProducts={platformFilteredProducts}
        activePlatform={activePlatform}
        onSelectPlatform={handleSelectPlatform}
        platformCounts={platformCounts}
        activeCategory={activeCategory}
        onSelectCategory={handleSelectMainCategory}
        activeSubCategory={activeSubCategory}
        onSelectSubCategory={(sub) => {
          startFilterTransition(() => {
            setActiveTab('catalog');
            setActiveSubCategory(sub);
          });
          trackCategoryFilter(activeCategory, sub);
        }}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'mix-match') {
            setMixMatchMuse('all');
          }
          setActiveTab(tab);
          trackTabSwitch(tab);
        }}
        mixMatchMuse={mixMatchMuse}
        onOpenProductById={(productId) => {
          const found = ASC_PRODUCTS.find((p) => p.id === productId);
          if (found) handleOpenDetail(found, 'product');
        }}
        onOpenDetail={handleOpenDetail}
        wishlist={wishlist}
        onToggleWishlist={handleToggleWishlist}
      />

      {/* 4. Strip Artikel Terbaru Otomatis dari Sister Universe EYTverse (Erika Yumna Tiffany) */}
      <EytverseStrip />

      {/* 5. Minimalist Footer with Social Media Icons & Info Popups */}
      <Footer
        onOpenInfoModal={(type) => setInfoModalType(type)}
        isAppInstalled={pwa.isInstalled}
        onInstallApp={pwa.triggerInstall}
      />

      {/* Pop-up Modals & Wishlist Drawer */}
      <ProductDetailModal
        product={selectedProduct}
        initialView={detailInitialView}
        onClose={handleCloseDetail}
        isWishlisted={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistIds={wishlist}
        onRemoveItem={handleRemoveWishlist}
        onOpenProduct={(product) => handleOpenDetail(product, 'product')}
      />

      {/* Info & Legal Pop-up Modal */}
      <InfoModal
        type={infoModalType}
        onClose={() => setInfoModalType(null)}
      />

      {/* PWA Install Floating Bar & Device Guide Modal */}
      <PwaInstallUi
        isInstalled={pwa.isInstalled}
        isIOS={pwa.isIOS}
        isInAppBrowser={pwa.isInAppBrowser}
        isBannerVisible={pwa.isBannerVisible}
        isGuideOpen={pwa.isGuideOpen}
        justInstalled={pwa.justInstalled}
        onDismissBanner={pwa.dismissBanner}
        onTriggerInstall={pwa.triggerInstall}
        onCloseGuide={pwa.closeGuide}
      />
    </main>
  );
}
