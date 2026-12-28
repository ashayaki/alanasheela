'use client';

import React, { useState, useEffect } from 'react';
import { X, Heart, Star, ShoppingBag, ExternalLink, Info, Image as ImageIcon, Sparkles, Lock } from 'lucide-react';
import { ASCProduct, getProductMuse } from '@/data/asc-products';
import { ZoomableProductImage } from '@/components/asc/ProtectedImage';
import { trackAffiliateClick } from '@/lib/analytics';
import { useLanguage, translateProductCategoryLabel, localizeMetaText } from '@/lib/i18n';

interface ProductDetailModalProps {
  product: ASCProduct | null;
  initialView?: 'product' | 'look';
  onClose: () => void;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
}

function PinterestLogoIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 0a12 12 0 0 0-4.37 23.18c-.06-.98-.12-2.5.02-3.58l.75-3.18s-.19-.38-.19-.94c0-.88.51-1.54 1.15-1.54.54 0 .8.4.8.89 0 .55-.35 1.37-.53 2.13-.15.63.32 1.15.94 1.15 1.13 0 2-.19 2-2.9 0-1.52-1.09-2.58-2.65-2.58-1.8 0-2.87 1.35-2.87 2.75 0 .55.21 1.13.48 1.45.05.06.06.12.04.18l-.18.73c-.03.11-.1.15-.22.1-1.03-.48-1.68-2-1.68-3.21 0-2.61 1.9-5.01 5.47-5.01 2.87 0 5.1 2.05 5.1 4.78 0 2.85-1.8 5.15-4.3 5.15-.84 0-1.63-.44-1.9-.96l-.52 1.97c-.19.72-.7 1.62-1.04 2.17A12 12 0 1 0 12 0z" />
    </svg>
  );
}

export function ProductDetailModal({
  product,
  initialView = 'product',
  onClose,
  isWishlisted,
  onToggleWishlist,
}: ProductDetailModalProps) {
  const { lang, isEn } = useLanguage();
  const hasFullLook = Boolean(product?.pinterestPinId || product?.fullLookImage);
  const isExclusiveFullLook = Boolean(!product?.pinterestPinId && product?.fullLookImage);
  const [viewMode, setViewMode] = useState<'product' | 'look'>(initialView);

  useEffect(() => {
    if (product) {
      setViewMode(hasFullLook ? initialView : 'product');
    }
  }, [product, initialView, hasFullLook]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white border border-[#ded5c6] rounded-3xl overflow-hidden shadow-2xl my-8 text-[#24291e]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-white/90 hover:bg-white text-[#4d5541] hover:text-[#24291e] border border-[#d8cfbf] transition-all cursor-pointer shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto">
          
          {/* Left Column: Full 9:16 Product Visual & Full Look (Exclusive Zoom-Only or Pinterest Pin) */}
          <div
            className="md:col-span-6 relative bg-white md:border-r border-[#efe7db] flex flex-col justify-center img-protected"
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
          >
            {/* Top View Switcher when Full Look is available */}
            {hasFullLook && (
              <div className="p-3 bg-[#f4eee4] border-b border-[#e5dcce] flex items-center gap-1.5 z-20">
                <button
                  type="button"
                  onClick={() => setViewMode('product')}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[11px] font-semibold tracking-wide transition-all cursor-pointer ${
                    viewMode === 'product'
                      ? 'bg-[#4a5438] text-white shadow-2xs'
                      : 'bg-white text-[#4d5541] hover:text-[#24291e] border border-[#ded5c6]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Product Photo' : 'Foto Produk'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('look')}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[11px] font-semibold tracking-wide transition-all cursor-pointer ${
                    viewMode === 'look'
                      ? 'bg-[#24291e] text-white shadow-2xs'
                      : 'bg-white text-[#4d5541] hover:text-[#24291e] border border-[#ded5c6]'
                  }`}
                >
                  {isExclusiveFullLook ? (
                    <>
                      <Sparkles
                        className={`w-3.5 h-3.5 ${viewMode === 'look' ? 'text-[#d9e5c5]' : 'text-[#4a5438]'}`}
                      />
                      <span>{isEn ? 'Exclusive Full Look' : 'Full Look Eksklusif'}</span>
                    </>
                  ) : (
                    <>
                      <PinterestLogoIcon
                        className={`w-3.5 h-3.5 ${viewMode === 'look' ? 'text-[#ff4d67]' : 'text-[#E60023]'}`}
                      />
                      <span>Full Look @asclala</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Main Visual Area */}
            {viewMode === 'look' && hasFullLook ? (
              <div
                className="flex-1 flex flex-col bg-[#faf7f2] select-none img-protected"
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
              >
                {/* Header: Exclusive ASC Shop Full Look vs Pinterest Embed */}
                {isExclusiveFullLook ? (
                  <div className="px-4 py-2.5 bg-white border-b border-[#ebe3d6] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#4a5438]" />
                      <div className="leading-tight">
                        <p className="text-xs font-bold text-[#24291e]">
                          {getProductMuse(product) === 'erika'
                            ? 'Erika Full Look'
                            : getProductMuse(product) === 'lala'
                            ? 'Lala Full Look'
                            : 'ASC Full Look'}
                        </p>
                        <p className="text-[10px] text-[#717a66]">
                          {isEn ? 'Exclusive to ASC Shop • Zoom Detail' : 'Eksklusif ASC Shop • Zoom Detail'}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#f0f4ea] text-[#4a5438] border border-[#d6e0c7]">
                      <Lock className="w-2.5 h-2.5" />
                      <span>{isEn ? 'Exclusive' : 'Eksklusif'}</span>
                    </span>
                  </div>
                ) : (
                  <div className="px-4 py-2.5 bg-white border-b border-[#ebe3d6] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PinterestLogoIcon className="w-4 h-4 text-[#E60023]" />
                      <div className="leading-tight">
                        <p className="text-xs font-bold text-[#24291e]">@asclala</p>
                        <p className="text-[10px] text-[#717a66]">Pinterest Full Look</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#f4eee4] text-[#4a5438] border border-[#e5dcce]">
                      Look Preview
                    </span>
                  </div>
                )}

                {/* Visual Container — Protected Zoom-Only for Exclusive Full Look, Shielded Embed for Pinterest */}
                {product.pinterestPinId ? (
                  <div className="relative flex-1 flex items-start justify-center overflow-y-auto p-3 max-h-[600px]">
                    <div
                      className="relative w-full max-w-[345px]"
                      style={{ height: `${product.pinterestPinHeight ?? 532}px` }}
                    >
                      <iframe
                        src={`https://assets.pinterest.com/ext/embed.html?id=${product.pinterestPinId}`}
                        title={`Full Look @asclala - ${product.name}`}
                        height={product.pinterestPinHeight ?? 532}
                        width="345"
                        frameBorder="0"
                        scrolling="no"
                        sandbox="allow-scripts allow-same-origin"
                        className="w-full h-full rounded-2xl bg-white border border-[#e5dcce] shadow-xs pointer-events-none select-none"
                      />
                      {/* Transparent shield prevents any click-through to Pinterest */}
                      <div
                        className="absolute inset-0 z-10 bg-transparent"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                ) : product.fullLookImage ? (
                  <div className="relative flex-1 flex items-center justify-center bg-white">
                    <ZoomableProductImage
                      key={`${product.id}-look`}
                      src={product.fullLookImage}
                      alt={`Full Look Eksklusif - ${product.name}`}
                      className="w-full aspect-[9/16] max-h-[74vh] mx-auto bg-white"
                    />
                  </div>
                ) : null}

                {/* Footer Credit */}
                {isExclusiveFullLook ? (
                  <div className="px-4 py-2 bg-white border-t border-[#ebe3d6] flex items-center justify-center gap-1.5 text-[10px] text-[#69725f]">
                    <Lock className="w-3 h-3 text-[#4a5438]" />
                    <span>{isEn ? 'Exclusive Full Look' : 'Full Look Eksklusif'}</span>
                    <strong className="text-[#24291e]">alanasheela.shop</strong>
                    <span>• {isEn ? 'Preview & Zoom Only' : 'Pratinjau & Zoom Only'}</span>
                  </div>
                ) : (
                  <div className="px-4 py-2 bg-white border-t border-[#ebe3d6] flex items-center justify-center gap-1.5 text-[10px] text-[#69725f]">
                    <PinterestLogoIcon className="w-3 h-3 text-[#E60023]" />
                    <span>
                      {isEn ? 'Full Look inspiration from Pinterest Pin' : 'Inspirasi Full Look dari Pin Pinterest'}
                    </span>
                    <strong className="text-[#24291e]">@asclala</strong>
                  </div>
                )}
              </div>
            ) : (
              <ZoomableProductImage
                key={product.id}
                src={product.image}
                alt={product.name}
                badge={product.badge}
                className="w-full aspect-[9/16] max-h-[82vh] mx-auto bg-white"
              />
            )}
          </div>

          {/* Right Column: Details & Affiliate Purchase Link (Tanpa Harga) */}
          <div className="md:col-span-6 p-6 sm:p-8 space-y-5 flex flex-col justify-between bg-white">
            
            {/* Header info */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-[0.2em] text-[#55623f] uppercase">
                  {translateProductCategoryLabel(product.categoryLabel, lang)}
                </span>
                <span className="flex items-center gap-1 text-[#4a5438] font-bold text-xs bg-[#eef3e8] px-2.5 py-1 rounded-full">
                  <Star className="w-3.5 h-3.5 fill-[#4a5438]" />
                  <span>{product.rating > 0 ? `Rating ${product.rating}` : 'Curated Pick'}</span>
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-serif-luxury font-medium text-[#24291e] leading-snug">
                {product.name}
              </h2>

              {/* Marketplace Partner badge */}
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                {product.platforms?.map((plat) => (
                  <span
                    key={plat}
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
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
                      ? isEn
                        ? 'Available on Shopee'
                        : 'Tersedia di Shopee'
                      : plat === 'amazon'
                      ? isEn
                        ? 'Available on Amazon'
                        : 'Tersedia di Amazon'
                      : plat === 'aliexpress'
                      ? isEn
                        ? 'Available on AliExpress'
                        : 'Tersedia di AliExpress'
                      : isEn
                      ? 'Available on TikTok Shop'
                      : 'Tersedia di TikTok Shop'}
                  </span>
                ))}
                {product.soldCount && (
                  <span className="text-xs text-[#717a66]">
                    {/(terjual|amazon|aliexpress|ulasan)/i.test(product.soldCount)
                      ? localizeMetaText(product.soldCount, lang)
                      : `${product.soldCount} ${isEn ? 'sold' : 'terjual'}`}
                  </span>
                )}
              </div>
            </div>

            {/* Muse Style Note (Lala vs Erika) */}
            <div className="p-4 rounded-2xl bg-[#f5efe4] border border-[#e5dcce] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-[#4a5438]">
                {getProductMuse(product) === 'erika' ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-[#5c7862]" />
                    <span>{isEn ? "Erika's Style Note:" : 'Catatan Gaya Erika:'}</span>
                  </>
                ) : (
                  <>
                    <Star className="w-3.5 h-3.5 fill-[#4a5438]" />
                    <span>{isEn ? "Lala's Style Note:" : 'Catatan Gaya Lala:'}</span>
                  </>
                )}
              </div>
              <p className="text-xs sm:text-sm italic text-[#39422f] leading-relaxed">
                “{product.lalaNote}”
              </p>
            </div>

            {/* Product Specs */}
            <div className="space-y-2 text-xs text-[#4d5541]">
              <p>
                <strong className="text-[#24291e] uppercase tracking-wider">
                  {isEn ? 'Fabric:' : 'Bahan:'}
                </strong>{' '}
                {localizeMetaText(product.fabric, lang)}
              </p>
              <p>
                <strong className="text-[#24291e] uppercase tracking-wider">
                  {isEn ? 'Color Options:' : 'Pilihan Warna:'}
                </strong>{' '}
                {localizeMetaText(product.color, lang)}
              </p>
              {product.sizes && (
                <p>
                  <strong className="text-[#24291e] uppercase tracking-wider">
                    {isEn ? 'Size Options:' : 'Pilihan Ukuran:'}
                  </strong>{' '}
                  <span className="font-semibold text-[#353e27] bg-[#f0f4ea] px-2.5 py-0.5 rounded-md border border-[#d6e0c7] ml-1">
                    {localizeMetaText(product.sizes, lang)}
                  </span>
                </p>
              )}
              <p className="text-[#646b5a] leading-relaxed pt-1">
                {product.description}
              </p>
            </div>

            {/* Check Price in Store Notice */}
            <div className="p-3 rounded-xl bg-[#f8f5ee] border border-[#e8dfd2] text-[11px] text-[#69725f] flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-[#55623f] shrink-0 mt-0.5" />
              <span>
                {isEn
                  ? 'Live prices, store promo vouchers, and size availability can be checked directly on the partner marketplace page.'
                  : 'Harga promo, voucher diskon toko, dan ketersediaan stok ukuran dapat dicek langsung di halaman produk marketplace tujuan.'}
              </span>
            </div>

            {/* Actions: Check Price & Buy via Affiliate */}
            <div className="pt-3 border-t border-[#ede5d8] space-y-2.5">
              <div className="flex items-center gap-3">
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
                      source: 'product_modal',
                    })
                  }
                  className="flex-1 flex items-center justify-center gap-2 bg-[#4a5438] hover:bg-[#3b442b] text-white font-medium text-xs tracking-wider uppercase py-3.5 px-6 rounded-xl shadow-sm hover:shadow transition-all cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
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
                  <ExternalLink className="w-3.5 h-3.5 ml-1" />
                </a>

                <button
                  onClick={() => onToggleWishlist(product.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isWishlisted
                      ? 'bg-[#8c4b57] border-[#8c4b57] text-white'
                      : 'bg-white border-[#ded5c6] text-[#4d5541] hover:text-[#8c4b57]'
                  }`}
                  title={isEn ? 'Save to Wishlist' : 'Simpan ke Wishlist'}
                >
                  <Heart className="w-4 h-4 fill-current" />
                </button>
              </div>

              <p className="text-[10px] text-center text-[#747e68]">
                {isEn
                  ? 'Official partner affiliate link • alanasheela.shop'
                  : 'Tautan resmi program affiliate toko partner • alanasheela.shop'}
              </p>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
