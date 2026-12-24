'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Navbar } from '@/components/asc/Navbar';
import { BannerCarousel } from '@/components/asc/BannerCarousel';
import { CatalogSection } from '@/components/asc/CatalogSection';
import { EytverseStrip } from '@/components/asc/EytverseStrip';
import { Footer } from '@/components/asc/Footer';
import { ProductDetailModal } from '@/components/asc/ProductDetailModal';
import { WishlistDrawer } from '@/components/asc/WishlistDrawer';
import { InfoModal, InfoModalType } from '@/components/asc/InfoModal';
import { usePwaInstall, PwaInstallUi } from '@/components/asc/PwaInstall';
import { ASC_PRODUCTS, ASCProduct, getProductMuse } from '@/data/asc-products';

export default function Page() {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeMuse, setActiveMuse] = useState<'all' | 'lala' | 'erika'>('all');
  const [activeTab, setActiveTab] = useState<'catalog' | 'mix-match'>('catalog');
  const [mixMatchMuse, setMixMatchMuse] = useState<'all' | 'lala' | 'erika'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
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
      } else if (museParam === 'erika' || museParam === 'lala') {
        setActiveMuse(museParam);
      }
      const catParam = params.get('category')?.toLowerCase();
      if (catParam) {
        setActiveCategory(catParam);
      }
      const productId = params.get('product');
      const viewParam = params.get('view') === 'look' ? 'look' : 'product';
      if (productId) {
        const found = ASC_PRODUCTS.find((p) => p.id === productId);
        if (found) {
          setDetailInitialView(viewParam);
          setSelectedProduct(found);
        }
      } else if (tabParam === 'mix-match' || tabParam === 'mixmatch' || museParam === 'erika' || museParam === 'lala' || catParam) {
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

  const handleOpenDetail = (product: ASCProduct, view: 'product' | 'look' = 'product') => {
    setDetailInitialView(view);
    setSelectedProduct(product);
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
  };

  const handleCloseDetail = () => {
    setSelectedProduct(null);
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('product') || url.searchParams.has('view')) {
        url.searchParams.delete('product');
        url.searchParams.delete('view');
        window.history.replaceState({}, '', url.pathname + (url.search ? url.search : ''));
      }
    } catch {}
  };

  const handleToggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('asc_wishlist', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  const handleRemoveWishlist = (id: string) => {
    setWishlist((prev) => {
      const next = prev.filter((item) => item !== id);
      try {
        localStorage.setItem('asc_wishlist', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return ASC_PRODUCTS.filter((product) => {
      let matchesCat = true;
      if (activeCategory === 'shopee') {
        matchesCat = product.platforms.includes('shopee');
      } else if (activeCategory === 'amazon') {
        matchesCat = product.platforms.includes('amazon');
      } else if (activeCategory === 'aliexpress') {
        matchesCat = product.platforms.includes('aliexpress');
      } else if (activeCategory !== 'all') {
        matchesCat = product.category === activeCategory;
      }

      const productMuse = getProductMuse(product);
      const matchesMuse = activeMuse === 'all' || productMuse === 'both' || productMuse === activeMuse;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.color.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.fabric.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q);

      return matchesCat && matchesMuse && matchesSearch;
    });
  }, [activeCategory, activeMuse, searchQuery]);

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen bg-[#fbf9f5] text-[#24281e] flex flex-col selection:bg-[#e4ede0] selection:text-[#2d361f]">
      {/* 1. Header & Strict 6 Categories Navigation */}
      <Navbar
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveTab('catalog');
          setActiveCategory(cat);
          scrollToCatalog();
        }}
        isAppInstalled={pwa.isInstalled}
        onInstallApp={pwa.triggerInstall}
      />

      {/* 2. Banner Berjalan / Slider Horizontal (Langsung di paling atas dengan Logo ASC terintegrasi) */}
      <BannerCarousel
        onSelectCategory={(cat) => {
          setActiveTab('catalog');
          setActiveCategory(cat);
          scrollToCatalog();
        }}
        onSelectMuse={(muse) => {
          setActiveTab('catalog');
          setActiveMuse(muse);
        }}
        onOpenMixMatch={(muse) => {
          setMixMatchMuse(muse);
          setActiveTab('mix-match');
          scrollToCatalog();
        }}
      />

      {/* 3. Katalog Belanja Terkurasi & Mix & Match Studio */}
      <CatalogSection
        products={filteredProducts}
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveTab('catalog');
          setActiveCategory(cat);
        }}
        activeMuse={activeMuse}
        onSelectMuse={(muse) => {
          setActiveTab('catalog');
          setActiveMuse(muse);
        }}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'mix-match') {
            setMixMatchMuse('all');
          }
          setActiveTab(tab);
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
