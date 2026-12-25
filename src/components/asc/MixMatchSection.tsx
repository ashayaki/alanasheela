'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  ShoppingBag,
  ExternalLink,
  ArrowRight,
  Layers,
  Check,
  Eye,
  Image as ImageIcon,
} from 'lucide-react';
import { ASC_MIX_MATCH_LOOKS, MixMatchLook, MixMatchItem } from '@/data/asc-mix-match';
import { ProtectedImage, ZoomableProductImage } from '@/components/asc/ProtectedImage';
import { trackAffiliateClick } from '@/lib/analytics';

interface MixMatchSectionProps {
  initialMuse?: 'all' | 'lala' | 'erika';
  onSelectCategory: (cat: string) => void;
  onOpenProductById?: (productId: string) => void;
  onBackToCatalog?: () => void;
}

function PinterestLogoIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.242 2.636 7.868 6.357 9.327-.088-.792-.167-2.008.035-2.874.182-.78 1.176-4.985 1.176-4.985s-.3-.6-.3-1.487c0-1.393.808-2.433 1.813-2.433.855 0 1.268.642 1.268 1.411 0 .86-.548 2.145-.831 3.337-.236.998.5 1.812 1.485 1.812 1.783 0 3.154-1.88 3.154-4.593 0-2.401-1.725-4.08-4.189-4.08-2.854 0-4.529 2.141-4.529 4.353 0 .862.332 1.787.746 2.289a.3.3 0 0 1 .069.288c-.076.316-.245.998-.278 1.138-.044.183-.146.222-.337.134-1.258-.586-2.044-2.425-2.044-3.903 0-3.178 2.309-6.096 6.657-6.096 3.495 0 6.211 2.491 6.211 5.819 0 3.473-2.189 6.268-5.228 6.268-1.021 0-1.981-.531-2.31-1.158l-.628 2.395c-.228.875-.843 1.972-1.255 2.641.946.292 1.948.45 2.987.45 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2z" />
    </svg>
  );
}

function getSlotIcon(item: MixMatchItem): string {
  if (item.slotIcon) return item.slotIcon;
  const label = item.slotLabel.toLowerCase();
  if (label.includes('hijab') || label.includes('pashmina') || label.includes('shawl')) return '🧕';
  if (label.includes('gamis') || label.includes('abaya') || label.includes('dress')) return '👗';
  if (label.includes('atas') || label.includes('top') || label.includes('outer') || label.includes('vest') || label.includes('cardigan') || label.includes('knit')) return '👚';
  if (label.includes('bawah') || label.includes('rok') || label.includes('celana') || label.includes('skirt')) return '👖';
  if (label.includes('tas') || label.includes('bag') || label.includes('clutch')) return '👜';
  if (label.includes('sepatu') || label.includes('heels') || label.includes('flat')) return '👠';
  if (label.includes('jam') || label.includes('watch')) return '⌚';
  return '✨';
}

function getMarketplaceBadgeStyle(platform: MixMatchItem['platform']): string {
  if (platform === 'shopee') return 'bg-[#fff5f2] border-[#fcd8cf] text-[#e04523]';
  if (platform === 'amazon') return 'bg-[#fff9eb] border-[#f4dfaa] text-[#9a6700]';
  return 'bg-[#fff3f0] border-[#f8cdc4] text-[#c9371b]';
}

export function MixMatchSection({
  initialMuse = 'all',
  onSelectCategory,
  onOpenProductById,
  onBackToCatalog,
}: MixMatchSectionProps) {
  const [museFilter, setMuseFilter] = useState<'all' | 'lala' | 'erika'>(initialMuse);
  const [activeLookId, setActiveLookId] = useState<string>('');
  const [mediaMode, setMediaMode] = useState<'pin' | 'photo'>('pin');

  useEffect(() => {
    setMuseFilter(initialMuse);
  }, [initialMuse]);

  const filteredLooks = useMemo(() => {
    if (museFilter === 'all') return ASC_MIX_MATCH_LOOKS;
    return ASC_MIX_MATCH_LOOKS.filter((look) => look.muse === museFilter);
  }, [museFilter]);

  const currentLook: MixMatchLook | null = useMemo(() => {
    if (filteredLooks.length === 0) return null;
    return filteredLooks.find((l) => l.id === activeLookId) ?? filteredLooks[0];
  }, [filteredLooks, activeLookId]);

  useEffect(() => {
    if (!currentLook) return;
    if (currentLook.pinterestPinId && !currentLook.fullLookImage) {
      setMediaMode('pin');
    } else if (currentLook.fullLookImage && !currentLook.pinterestPinId) {
      setMediaMode('photo');
    } else {
      setMediaMode('photo');
    }
  }, [currentLook?.id]);

  const blueprintSlots = [
    { icon: '🧕', label: 'Hijab / Shawl' },
    { icon: '👚', label: 'Atasan / Outer' },
    { icon: '👖', label: 'Bawahan / Rok' },
    { icon: '👜', label: 'Tas' },
    { icon: '👠', label: 'Sepatu' },
    { icon: '⌚', label: 'Jam Tangan / Aksesoris' },
  ];

  return (
    <div id="mix-match-studio" className="w-full">
      {/* Muse Filter Sub-Pills inside Mix & Match */}
      <div className="flex items-center justify-center gap-2 flex-wrap mb-8">
        {[
          { id: 'all' as const, label: 'Semua Look' },
          { id: 'lala' as const, label: '✦ Mix & Match Lala' },
          { id: 'erika' as const, label: '✿ Mix & Match Erika' },
        ].map((tab) => {
          const isActive = museFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMuseFilter(tab.id)}
              className={`px-4 py-2 rounded-full text-[11px] font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                isActive
                  ? tab.id === 'erika'
                    ? 'bg-[#5c7862] text-white shadow-xs'
                    : 'bg-[#4a5438] text-white shadow-xs'
                  : 'bg-white text-[#4d5541] hover:text-[#24291e] hover:bg-[#f6f2ec] border border-[#e5dcce]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Empty State — Fresh Blueprint Ready for Look #1 */}
      {!currentLook ? (
        <div className="bg-white rounded-3xl border border-[#e5dcce] shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Blueprint: Full Look Frame */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#f6f1e7] via-[#fbf9f5] to-[#eef3e8] p-7 sm:p-10 flex flex-col items-center justify-center text-center border-b lg:border-b-0 lg:border-r border-[#eae1d4]">
              <div className="w-16 h-16 rounded-2xl bg-white border border-[#dce4d3] shadow-xs flex items-center justify-center mb-4 text-[#4a5438]">
                <Layers className="w-7 h-7" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-[0.18em] uppercase bg-white text-[#4a5438] border border-[#d7e0cb] mb-3">
                <Sparkles className="w-3 h-3" />
                <span>One Look • Many Pieces</span>
              </span>
              <h3 className="font-serif-luxury text-2xl sm:text-3xl font-medium text-[#24291e] leading-snug mb-2">
                {museFilter === 'lala'
                  ? 'Mix & Match by Lala'
                  : museFilter === 'erika'
                  ? 'Mix & Match by Erika'
                  : 'Mix & Match Style Studio'}
              </h3>
              <p className="text-xs sm:text-sm text-[#5f6655] max-w-sm leading-relaxed mb-5">
                Kurasi padu padan lengkap dari ujung hijab sampai sepatu sedang kami rangkai satu per satu—lengkap dengan inspirasi Full Look{' '}
                <span className="font-semibold text-[#24291e]">@asclala</span> dan link belanja tiap itemnya.
              </p>
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#e5dcce] text-[11px] font-medium text-[#4d5541]">
                <PinterestLogoIcon className="w-3.5 h-3.5 text-[#E60023]" />
                <span>Terintegrasi dengan Full Look @asclala</span>
              </div>
            </div>

            {/* Right Blueprint: Modular Item Pieces Preview */}
            <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between bg-white">
              <div>
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#55623f] mb-1">
                  Format Studio Interaktif
                </p>
                <h4 className="font-serif-luxury text-xl sm:text-2xl font-medium text-[#24291e] mb-2">
                  Satu Tampilan Utuh, Mudah Dicek Per Item
                </h4>
                <p className="text-xs text-[#69725e] leading-relaxed mb-6">
                  Setiap look yang tayang nanti akan memecah outfit menjadi kartu-kartu terpisah agar kamu bisa langsung pilih bagian yang paling kamu suka di Shopee, Amazon, atau AliExpress:
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-7">
                  {blueprintSlots.map((slot) => (
                    <div
                      key={slot.label}
                      className="rounded-2xl border border-dashed border-[#d8cfc0] bg-[#fbf9f5] px-3.5 py-3 flex items-center gap-2.5"
                    >
                      <span className="text-lg">{slot.icon}</span>
                      <span className="text-xs font-medium text-[#3b442b]">{slot.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {onBackToCatalog && (
                <div className="pt-4 border-t border-[#f0e9dd] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-[#78826b]">
                    Sambil menunggu look perdana rilis, kamu bisa jelajahi katalog satuan dulu.
                  </span>
                  <button
                    type="button"
                    onClick={onBackToCatalog}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4a5438] hover:bg-[#3b442b] text-white text-xs font-medium tracking-wider uppercase transition-all cursor-pointer shadow-2xs"
                  >
                    <span>Lihat Katalog Satuan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Active Mix & Match Studio (2-Column Interactive Layout) */
        <div className="space-y-6">
          {/* Look Selector Pills */}
          <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            {filteredLooks.map((look, idx) => {
              const isSelected = look.id === currentLook.id;
              return (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => setActiveLookId(look.id)}
                  className={`px-4 py-2 rounded-full text-xs font-medium tracking-wide whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? look.muse === 'erika'
                        ? 'bg-[#5c7862] text-white shadow-xs font-semibold'
                        : 'bg-[#4a5438] text-white shadow-xs font-semibold'
                      : 'bg-white text-[#4d5541] hover:text-[#24291e] hover:bg-[#f6f2ec] border border-[#e5dcce]'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                  <span>
                    {look.muse === 'erika' ? '✿' : '✦'} Look {String(idx + 1).padStart(2, '0')}: {look.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 2-Column Studio Card */}
          <div className="bg-white rounded-3xl border border-[#e5dcce] shadow-sm overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* LEFT COLUMN: Full Look (Photo or Integrated Pinterest @asclala Pin) */}
              <div className="lg:col-span-5 bg-[#f7f3eb] p-5 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#eae1d4]">
                <div className="space-y-4">
                  {/* Muse & Occasion Header */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase text-white ${
                        currentLook.muse === 'erika' ? 'bg-[#5c7862]' : 'bg-[#4a5438]'
                      }`}
                    >
                      <span>{currentLook.muse === 'erika' ? '✿ Erika Mix & Match' : '✦ Lala Mix & Match'}</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white border border-[#e2d9c9] text-[#4d5541]">
                      {currentLook.occasion}
                    </span>
                  </div>

                  {/* Toggle if both photo and Pinterest Pin exist */}
                  {currentLook.fullLookImage && currentLook.pinterestPinId && (
                    <div className="inline-flex items-center p-1 rounded-full bg-white border border-[#e5dcce] w-full justify-center">
                      <button
                        type="button"
                        onClick={() => setMediaMode('photo')}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                          mediaMode === 'photo'
                            ? 'bg-[#4a5438] text-white'
                            : 'text-[#4d5541] hover:text-[#24291e]'
                        }`}
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Foto Full Look</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMediaMode('pin')}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                          mediaMode === 'pin'
                            ? 'bg-[#4a5438] text-white'
                            : 'text-[#4d5541] hover:text-[#24291e]'
                        }`}
                      >
                        <PinterestLogoIcon className="w-3.5 h-3.5 text-[#E60023]" />
                        <span>Pin @asclala</span>
                      </button>
                    </div>
                  )}

                  {/* Full Look Visual Frame */}
                  {mediaMode === 'pin' && currentLook.pinterestPinId ? (
                    <div className="rounded-2xl bg-white border border-[#e5dcce] p-3 flex flex-col items-center overflow-hidden">
                      <div className="w-full flex items-center justify-between pb-2 mb-2 border-b border-[#f0e9dd]">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#24291e]">
                          <PinterestLogoIcon className="w-4 h-4 text-[#E60023]" />
                          <span>Full Look • @asclala</span>
                        </div>
                        <span className="text-[10px] font-medium text-[#78826b]">Tampilan Terintegrasi</span>
                      </div>
                      <div className="w-full flex justify-center overflow-hidden rounded-xl bg-[#fbf9f5]">
                        <iframe
                          src={`https://assets.pinterest.com/ext/embed.html?id=${currentLook.pinterestPinId}`}
                          height={currentLook.pinterestPinHeight || 618}
                          width="345"
                          frameBorder="0"
                          scrolling="no"
                          title={`Full Look ${currentLook.title} — @asclala`}
                          className="max-w-full rounded-xl"
                        />
                      </div>
                    </div>
                  ) : currentLook.fullLookImage ? (
                    <ZoomableProductImage
                      src={currentLook.fullLookImage}
                      alt={currentLook.title}
                      badge={currentLook.badge}
                      className="rounded-2xl bg-white border border-[#e5dcce] aspect-[9/16] max-h-[640px] mx-auto shadow-2xs"
                    />
                  ) : null}
                </div>

                {/* Look Title & Note */}
                <div className="mt-4 pt-4 border-t border-[#e5dcce] space-y-1.5">
                  <h3 className="font-serif-luxury text-2xl font-medium text-[#24291e] leading-snug">
                    {currentLook.title}
                  </h3>
                  <p className="text-xs text-[#5f6655] leading-relaxed">{currentLook.subtitle}</p>
                  {currentLook.note && (
                    <div className="mt-2.5 p-3 rounded-xl bg-white border border-[#e7dfd1] text-xs text-[#4b543f] italic leading-relaxed">
                      &ldquo;{currentLook.note}&rdquo;
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN: Modular Item Cards */}
              <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between bg-white">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-[#f0e9dd]">
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#55623f]">
                        One Look • Many Pieces
                      </p>
                      <h4 className="font-serif-luxury text-xl sm:text-2xl font-medium text-[#24291e]">
                        Rincian Item dalam Look Ini ({currentLook.items.length} Pieces)
                      </h4>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {currentLook.items.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#fdfcf9] rounded-2xl p-3.5 border border-[#e5dcce] hover:border-[#8b9973] shadow-2xs transition-all flex flex-col justify-between group"
                      >
                        <div>
                          {/* Slot & Marketplace Badges */}
                          <div className="flex items-center justify-between gap-1.5 mb-2.5">
                            <span className="text-[10px] font-bold tracking-wider uppercase text-[#4a5438] bg-[#eef3e8] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                              <span>{getSlotIcon(item)}</span>
                              <span>{item.slotLabel}</span>
                            </span>
                            <span
                              className={`text-[9.5px] font-semibold px-2 py-0.5 rounded-full border ${getMarketplaceBadgeStyle(
                                item.platform
                              )}`}
                            >
                              {item.marketplaceName}
                            </span>
                          </div>

                          {/* Thumbnail & Details */}
                          <div className="flex gap-3 items-center">
                            <ProtectedImage
                              src={item.image}
                              alt={item.name}
                              className="w-16 aspect-[9/16] rounded-xl bg-white shrink-0 border border-[#eae1d4]"
                              imgClassName="w-full h-full object-contain object-center transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <h5 className="font-serif-luxury text-sm font-medium text-[#24291e] line-clamp-2 leading-snug">
                                {item.name}
                              </h5>
                              {item.color && (
                                <p className="text-[11px] text-[#78826b] truncate">
                                  Warna: <span className="font-medium text-[#444d36]">{item.color}</span>
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="pt-3 mt-3 border-t border-[#f0e9dd] space-y-1.5">
                          <a
                            href={item.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              trackAffiliateClick({
                                id: item.productId || item.id,
                                name: item.name,
                                category: item.slotLabel,
                                marketplace: item.marketplaceName,
                                url: item.affiliateUrl,
                                source: 'mix_match',
                              })
                            }
                            className="w-full flex items-center justify-center gap-1.5 bg-[#4a5438] hover:bg-[#3b442b] text-white text-[11px] font-semibold tracking-wider uppercase py-2 px-3 rounded-xl transition-all shadow-2xs"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Cek di {item.marketplaceName}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>

                          {item.productId && onOpenProductById ? (
                            <button
                              type="button"
                              onClick={() => onOpenProductById(item.productId!)}
                              className="w-full text-center text-[10.5px] font-medium text-[#5c6846] hover:text-[#2a321e] hover:underline flex items-center justify-center gap-1 cursor-pointer transition-colors py-0.5"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Lihat Detail Produk</span>
                            </button>
                          ) : item.categoryTab ? (
                            <button
                              type="button"
                              onClick={() => onSelectCategory(item.categoryTab!)}
                              className="w-full text-center text-[10.5px] font-medium text-[#5c6846] hover:text-[#2a321e] hover:underline flex items-center justify-center gap-1 cursor-pointer transition-colors py-0.5"
                            >
                              <span>Lihat di Menu {item.categoryTab.toUpperCase()}</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
