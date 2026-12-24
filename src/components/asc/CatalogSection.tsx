'use client';

import React from 'react';
import { Heart, Eye, ExternalLink, Star, ShoppingBag, Sparkles } from 'lucide-react';
import { ASCProduct, getProductMuse } from '@/data/asc-products';
import { MixMatchSection } from '@/components/asc/MixMatchSection';

interface CatalogSectionProps {
  products: ASCProduct[];
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  activeMuse?: 'all' | 'lala' | 'erika';
  onSelectMuse?: (muse: 'all' | 'lala' | 'erika') => void;
  activeTab?: 'catalog' | 'mix-match';
  onSelectTab?: (tab: 'catalog' | 'mix-match') => void;
  mixMatchMuse?: 'all' | 'lala' | 'erika';
  onOpenProductById?: (productId: string) => void;
  onOpenDetail: (product: ASCProduct, view?: 'product' | 'look') => void;
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
}

function PinterestLogoIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 0a12 12 0 0 0-4.37 23.18c-.06-.98-.12-2.5.02-3.58l.75-3.18s-.19-.38-.19-.94c0-.88.51-1.54 1.15-1.54.54 0 .8.4.8.89 0 .55-.35 1.37-.53 2.13-.15.63.32 1.15.94 1.15 1.13 0 2-.19 2-2.9 0-1.52-1.09-2.58-2.65-2.58-1.8 0-2.87 1.35-2.87 2.75 0 .55.21 1.13.48 1.45.05.06.06.12.04.18l-.18.73c-.03.11-.1.15-.22.1-1.03-.48-1.68-2-1.68-3.21 0-2.61 1.9-5.01 5.47-5.01 2.87 0 5.1 2.05 5.1 4.78 0 2.85-1.8 5.15-4.3 5.15-.84 0-1.63-.44-1.9-.96l-.52 1.97c-.19.72-.7 1.62-1.04 2.17A12 12 0 1 0 12 0z" />
    </svg>
  );
}

export function CatalogSection({
  products,
  activeCategory,
  onSelectCategory,
  activeMuse = 'all',
  onSelectMuse,
  activeTab = 'catalog',
  onSelectTab,
  mixMatchMuse = 'all',
  onOpenProductById,
  onOpenDetail,
  wishlist,
  onToggleWishlist,
}: CatalogSectionProps) {
  // Category list including Tas, Sepatu, Shopee, Amazon, and AliExpress
  const categories = [
    { id: 'all', label: 'Semua' },
    { id: 'tops', label: 'Tops' },
    { id: 'bottoms', label: 'Bottoms' },
    { id: 'tas', label: 'Tas' },
    { id: 'sepatu', label: 'Sepatu' },
    { id: 'gamis', label: 'Gamis' },
    { id: 'abaya', label: 'Abaya' },
    { id: 'hijab', label: 'Hijab' },
    { id: 'accessories', label: 'Aksesoris' },
    { id: 'shopee', label: 'Shopee' },
    { id: 'amazon', label: 'Amazon' },
    { id: 'aliexpress', label: 'AliExpress' },
  ];

  return (
    <section id="catalog-section" className="w-full py-12 lg:py-16 bg-[#fbf9f5] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Clean Minimalist Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-6">
          <p className="text-xs font-bold tracking-[0.25em] text-[#55623f] uppercase">
            Inspirasi Belanja Modis
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif-luxury font-medium text-[#24291e]">
            Katalog <span className="italic font-normal text-[#4a5438]">Lala &amp; Erika Picks</span>
          </h2>
          <p className="text-[#5f6655] text-xs sm:text-sm">
            Rekomendasi busana elegan ala Lala &amp; kasual chic ala Erika dari Shopee, Amazon &amp; AliExpress
          </p>
        </div>

        {/* Sister Muse Switcher (Semua / Lala / Erika / Mix & Match) */}
        {onSelectMuse && (
          <div className="flex flex-col items-center gap-2 mb-6">
            <div className="inline-flex items-center p-1 rounded-full bg-[#f1ebe0] border border-[#e2d9c9] shadow-2xs flex-wrap justify-center">
              {[
                { id: 'all' as const, label: 'Semua Gaya' },
                { id: 'lala' as const, label: '✦ Lala Picks' },
                { id: 'erika' as const, label: '✿ Erika Picks' },
              ].map((m) => {
                const isSelected = activeTab === 'catalog' && activeMuse === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      if (onSelectTab) onSelectTab('catalog');
                      onSelectMuse(m.id);
                    }}
                    className={`px-4 py-1.5 rounded-full text-[11px] font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#4a5438] text-white shadow-xs'
                        : 'text-[#4d5541] hover:text-[#24291e]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
              {onSelectTab && (
                <button
                  type="button"
                  onClick={() => onSelectTab('mix-match')}
                  className={`px-4 py-1.5 rounded-full text-[11px] font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                    activeTab === 'mix-match'
                      ? 'bg-[#2c3420] text-white shadow-xs'
                      : 'text-[#4d5541] hover:text-[#24291e]'
                  }`}
                >
                  ❖ Mix &amp; Match
                </button>
              )}
            </div>
            {activeTab === 'catalog' && activeMuse === 'erika' && (
              <a
                href="https://www.eytverse.site/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4a5438] hover:underline"
              >
                <span>Kenalan dengan semesta kreatif Erika Yumna Tiffany di EYTverse</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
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
        <>
        {/* Category Filter Pills - Clean & Aesthetic */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-5 py-2.5 rounded-full text-xs font-medium tracking-wider uppercase whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#4a5438] text-white shadow-xs font-semibold'
                    : 'bg-white text-[#4d5541] hover:text-[#24291e] hover:bg-[#f6f2ec] border border-[#e5dcce]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {products.length === 0 ? (
          <div className="text-center py-20 px-4 max-w-md mx-auto space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#f0f4ea] flex items-center justify-center text-[#55623f] border border-[#dce5d2]">
              <Sparkles className="w-5 h-5 text-[#6c7853]" />
            </div>
            <p className="text-lg font-serif-luxury font-medium text-[#24281e]">
              {activeCategory === 'tas'
                ? 'Koleksi Tas Sedang Disiapkan'
                : activeCategory === 'amazon'
                ? 'Koleksi Amazon Sedang Disiapkan'
                : activeCategory === 'aliexpress'
                ? 'Koleksi AliExpress Sedang Disiapkan'
                : 'Belum Ada Produk di Kategori Ini'}
            </p>
            <p className="text-xs text-[#717a66] leading-relaxed">
              {activeCategory === 'tas' || activeCategory === 'amazon' || activeCategory === 'aliexpress'
                ? 'Kurasi produk rekomendasi terbaik pilihan Lala akan segera dihadirkan di sini.'
                : 'Silakan pilih kategori lainnya atau tampilkan semua koleksi terkurasi.'}
            </p>
            <button
              onClick={() => onSelectCategory('all')}
              className="mt-2 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4a5438] hover:bg-[#3b442b] text-white text-xs font-medium tracking-wider uppercase transition-all cursor-pointer shadow-2xs"
            >
              <span>Tampilkan Semua Koleksi</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => {
              const isWishlisted = wishlist.includes(product.id);

              return (
                <div
                  key={product.id}
                  className="olive-cream-card rounded-2xl overflow-hidden flex flex-col group bg-white"
                >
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
                      className="w-full h-full object-contain object-center pointer-events-none select-none transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                      {product.badge && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-white/95 backdrop-blur-md border border-[#cdd8be] text-[#3e4a2d] shadow-2xs">
                          {product.badge}
                        </span>
                      )}
                      {getProductMuse(product) === 'both' ? (
                        <span className="ml-auto px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-gradient-to-r from-[#4a5438] to-[#5c7862] text-white flex items-center gap-1 shadow-2xs">
                          <Sparkles className="w-3 h-3" />
                          Lala &amp; Erika
                        </span>
                      ) : getProductMuse(product) === 'erika' ? (
                        <span className="ml-auto px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-[#5c7862] text-white flex items-center gap-1 shadow-2xs">
                          <Sparkles className="w-3 h-3" />
                          Erika Pick
                        </span>
                      ) : product.isLalaPick ? (
                        <span className="ml-auto px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-[#4a5438] text-white flex items-center gap-1 shadow-2xs">
                          <Star className="w-3 h-3 fill-white" />
                          Lala Pick
                        </span>
                      ) : null}
                    </div>

                    {/* Quick Action Overlay on Hover */}
                    <div className="absolute inset-0 bg-[#252b20]/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 p-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDetail(product, 'product');
                        }}
                        className="px-4 py-2.5 rounded-full bg-white hover:bg-[#f6f2eb] text-[#2c3420] text-xs font-medium tracking-wider uppercase flex items-center gap-1.5 border border-white/80 transition-all cursor-pointer shadow-md"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#4a5438]" />
                        <span>Lihat Detail</span>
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
                        title="Simpan ke Wishlist"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                    </div>

                    {/* Integrated Pinterest Full Look Pill (Opens inside web modal, no outbound Pinterest link) */}
                    {(product.pinterestPinId || product.fullLookImage) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDetail(product, 'look');
                        }}
                        className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 hover:bg-white text-[#24291e] border border-[#e5dcce] shadow-sm text-[10px] font-semibold tracking-wide transition-all cursor-pointer"
                        title="Lihat inspirasi Full Look dari Pin @asclala di dalam web"
                      >
                        <PinterestLogoIcon className="w-3.5 h-3.5 text-[#E60023] shrink-0" />
                        <span>Full Look • @asclala</span>
                      </button>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3 bg-white">
                    <div>
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="text-[10px] tracking-[0.18em] uppercase text-[#616e49] font-bold">
                          {product.categoryLabel}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {product.sizes && (
                            <span className="text-[9px] font-medium text-[#4a5438] bg-[#f0f4ea] px-1.5 py-0.5 rounded border border-[#d6e0c7]">
                              {product.sizes}
                            </span>
                          )}
                          {product.soldCount && (
                            <span className="text-[10px] text-[#717a66]">
                              {/(terjual|amazon|aliexpress|ulasan)/i.test(product.soldCount)
                                ? product.soldCount
                                : `${product.soldCount} terjual`}
                            </span>
                          )}
                        </div>
                      </div>

                      <h3
                        onClick={() => onOpenDetail(product)}
                        className="font-serif-luxury text-base text-[#24291e] font-medium hover:text-[#4a5438] transition-colors cursor-pointer mt-0.5 line-clamp-2 leading-snug"
                      >
                        {product.name}
                      </h3>
                      <p className="text-xs text-[#636c58] line-clamp-2 mt-1.5 font-light leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    {/* Affiliate Store Link (Tanpa Harga, Pengunjung Cek Sendiri) */}
                    <div className="pt-2.5 border-t border-[#ede5d8] space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {product.platforms?.map((plat) => (
                            <span
                              key={plat}
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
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
                        <span className="text-[11px] text-[#717a66]">
                          Cek harga &amp; promo
                        </span>
                      </div>

                      {/* Direct Affiliate Shop Button */}
                      <a
                        href={product.affiliateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center gap-2 bg-[#4a5438] hover:bg-[#3b442b] text-white text-xs font-medium tracking-wider uppercase py-2.5 rounded-xl transition-all cursor-pointer shadow-2xs"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>
                          {product.marketplaceName === 'Amazon'
                            ? 'Cek di Amazon'
                            : product.marketplaceName === 'AliExpress'
                            ? 'Cek di AliExpress'
                            : 'Cek di Toko'}
                        </span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        </>
        )}

      </div>
    </section>
  );
}
