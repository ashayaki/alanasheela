'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Megaphone, ArrowRight, ArrowUpRight } from 'lucide-react';

interface SlideItem {
  id: string;
  type: 'graphic' | 'brand' | 'showcase' | 'ad-slot';
  title: string;
  tagline?: string;
  subtitle: string;
  badge: string;
  image: string;
  ctaText: string;
  ctaLink: string;
  targetCategory?: string;
  targetMuse?: 'all' | 'lala' | 'erika';
  targetTab?: 'catalog' | 'mix-match';
  externalCtaLabel?: string;
  externalCtaUrl?: string;
  isExternal?: boolean;
  showLogo?: boolean;
  isGraphic?: boolean;
  objectPosition?: string;
  fitMode?: 'cover' | 'contain';
  bgColor?: string;
}

interface BannerCarouselProps {
  onSelectCategory?: (category: string) => void;
  onSelectMuse?: (muse: 'all' | 'lala' | 'erika') => void;
  onOpenMixMatch?: (muse: 'all' | 'lala' | 'erika') => void;
}

export function BannerCarousel({ onSelectCategory, onSelectMuse, onOpenMixMatch }: BannerCarouselProps) {
  const slides: SlideItem[] = [
    {
      id: 'banner-signature',
      type: 'graphic',
      isGraphic: true,
      title: 'ASC — Alana Sheela Clarissa',
      tagline: 'INSPIRED BY LALA, PICKED FOR YOU',
      subtitle: 'Modest Fashion, Elegant Style, Uniquely You.',
      badge: 'Curated by Lala',
      image: '/banners/banner-asc-alana-sheela-clarissa-navy.webp',
      fitMode: 'contain',
      bgColor: '#0b1930',
      ctaText: 'Jelajahi Koleksi Pilihan',
      ctaLink: '#catalog-section',
      targetCategory: 'all',
    },
    {
      id: 'banner-mix-match-navy',
      type: 'graphic',
      isGraphic: true,
      title: 'Mix & Match by Lala — One Look Many Pieces',
      tagline: 'ONE LOOK MANY PIECES',
      subtitle: 'Inspirasi padu padan lengkap dari hijab, atasan, rok, tas, sepatu, hingga jam tangan.',
      badge: 'Mix & Match Studio',
      image: '/banners/banner-mix-match-by-lala-navy.webp',
      fitMode: 'contain',
      bgColor: '#0c172e',
      ctaText: 'Buka Mix & Match Lala',
      ctaLink: '#catalog-section',
      targetTab: 'mix-match',
      targetMuse: 'lala',
    },
    {
      id: 'banner-character-profile',
      type: 'graphic',
      isGraphic: true,
      title: 'Character Profile — Alana Sheela Clarissa (The Radiant Light)',
      tagline: 'ALANA • SHEELA • CLARISSA',
      subtitle: 'Sosok yang membawa ketenangan, memiliki karakter baik, dan memancarkan kecemerlangan.',
      badge: 'Character Profile',
      image: '/banners/banner-character-profile-lala-v2.webp',
      fitMode: 'contain',
      bgColor: '#f4eff0',
      ctaText: 'Lihat Katalog',
      ctaLink: '#catalog-section',
      targetCategory: 'all',
    },
    {
      id: 'banner-character-profile-erika',
      type: 'graphic',
      isGraphic: true,
      title: 'Character Profile — Erika Yumna Tiffany (The Dynamic Light)',
      tagline: 'CHEERFUL • PLAYFUL • GEN Z ENERGY',
      subtitle: 'Bright mind, warm heart, and endless possibilities — Stay soft, stay bright, stay you.',
      badge: 'Character Profile',
      image: '/banners/banner-character-profile-erika-v2.webp',
      fitMode: 'contain',
      bgColor: '#f5f4ee',
      ctaText: 'Jelajahi Semua Gaya',
      ctaLink: '#catalog-section',
      targetCategory: 'all',
      targetMuse: 'erika',
      externalCtaLabel: '✦ Kunjungi EYTverse',
      externalCtaUrl: 'https://www.eytverse.site/',
    },
    {
      id: 'banner-mix-match-erika',
      type: 'graphic',
      isGraphic: true,
      title: 'Mix & Match by Erika — One Look Many Pieces',
      tagline: 'ONE LOOK MANY PIECES',
      subtitle: 'Inspirasi padu padan kasual chic ala Erika dari hijab, atasan, celana, tas, sepatu, hingga jam tangan.',
      badge: 'Mix & Match Studio',
      image: '/banners/banner-mix-match-by-erika.jpg',
      fitMode: 'contain',
      bgColor: '#f6f1eb',
      ctaText: 'Buka Mix & Match Erika',
      ctaLink: '#catalog-section',
      targetTab: 'mix-match',
      targetMuse: 'erika',
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Auto-slide every 4.5 seconds
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  // Touch Swipe Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 50) {
      handleNext();
    } else if (diff < -50) {
      handlePrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-2">
      <div
        className="relative w-full rounded-3xl overflow-hidden shadow-sm border border-[#e2d8ca] bg-[#f4eee4] group"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Slides Track */}
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {slides.map((slide) => {
            if (slide.isGraphic) {
              const isContain = slide.fitMode === 'contain';
              return (
                <div
                  key={slide.id}
                  className={`w-full shrink-0 relative aspect-[20/9] sm:aspect-[21/9] min-h-[160px] sm:min-h-[260px] md:min-h-[340px] flex items-center justify-center cursor-pointer overflow-hidden ${
                    isContain ? 'bg-[#f4eff0]' : 'bg-[#f4eee4]'
                  }`}
                  style={slide.bgColor ? { backgroundColor: slide.bgColor } : undefined}
                  onClick={() => {
                    if (slide.targetTab === 'mix-match' && onOpenMixMatch) {
                      onOpenMixMatch(slide.targetMuse || 'all');
                    } else {
                      if (slide.targetMuse && onSelectMuse) {
                        onSelectMuse(slide.targetMuse);
                      } else if (onSelectMuse) {
                        onSelectMuse('all');
                      }
                      if (slide.targetCategory && onSelectCategory) {
                        onSelectCategory(slide.targetCategory);
                      }
                    }
                    const el = document.getElementById('catalog-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  {isContain && (
                    <img
                      src={slide.image}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-xl opacity-45 pointer-events-none select-none"
                    />
                  )}
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className={`relative z-10 w-full h-full transition-transform duration-700 hover:scale-[1.01] ${
                      isContain ? 'object-contain object-center' : 'object-cover object-center'
                    }`}
                    style={slide.objectPosition ? { objectPosition: slide.objectPosition } : undefined}
                    loading={slide.id === 'banner-signature' ? 'eager' : 'lazy'}
                  />
                  {slide.externalCtaUrl && slide.externalCtaLabel && (
                    <a
                      href={slide.externalCtaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white/95 hover:bg-[#4a5438] text-[#2c3420] hover:text-white border border-[#d6ccb9] hover:border-[#4a5438] text-[10px] sm:text-xs font-semibold tracking-wider uppercase shadow-md transition-all"
                    >
                      <span>{slide.externalCtaLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              );
            }

            const isAd = slide.type === 'ad-slot';

            return (
              <div
                key={slide.id}
                className="w-full shrink-0 relative aspect-[20/9] sm:aspect-[21/9] min-h-[180px] sm:min-h-[260px] md:min-h-[340px] flex items-center"
              >
                {/* Background Image */}
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                  loading="lazy"
                />

                {/* Gradient Dimmer for Readability */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#171e15]/95 via-[#1d261b]/80 sm:via-[#1d261b]/70 to-transparent pointer-events-none" />

                {/* Slide Content: With ASC Logo Integrated */}
                <div className="relative z-10 px-6 sm:px-12 md:px-16 py-6 max-w-2xl text-white space-y-3">
                  
                  {/* Top Badge & ASC Lily Logo Icon */}
                  <div className="flex items-center gap-3">
                    {slide.showLogo && (
                      <div className="p-1 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 shadow-xs shrink-0">
                        <img
                          src="/images/asc-logo.png"
                          alt="ASC Logo"
                          className="h-9 sm:h-11 w-auto object-contain brightness-105"
                          style={{ maxHeight: '44px', width: 'auto' }}
                        />
                      </div>
                    )}

                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white/20 backdrop-blur-md border border-white/30 text-white">
                      {isAd ? (
                        <Megaphone className="w-3.5 h-3.5 text-[#e6f2dc]" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-[#e6f2dc]" />
                      )}
                      <span>{slide.badge}</span>
                    </div>
                  </div>

                  {/* Title */}
                  <h2 className="font-serif-luxury text-2xl sm:text-4xl md:text-5xl font-medium leading-[1.1] text-white">
                    {slide.title}
                  </h2>

                  {/* Tagline if available */}
                  {slide.tagline && (
                    <p className="text-xs sm:text-sm font-bold tracking-[0.18em] uppercase text-[#dbe8d2] pt-0.5">
                      {slide.tagline}
                    </p>
                  )}

                  {/* Subtitle */}
                  <p className="text-xs sm:text-base text-[#e0e8db] font-light leading-relaxed max-w-lg line-clamp-2">
                    {slide.subtitle}
                  </p>

                  {/* CTA Button */}
                  <div className="pt-2">
                    <a
                      href={slide.ctaLink}
                      target={slide.isExternal ? '_blank' : '_self'}
                      rel={slide.isExternal ? 'noopener noreferrer' : ''}
                      onClick={(e) => {
                        if (slide.targetCategory && onSelectCategory) {
                          e.preventDefault();
                          onSelectCategory(slide.targetCategory);
                          const el = document.getElementById('catalog-section');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      className={`inline-flex items-center gap-2 text-xs font-medium tracking-wider uppercase px-6 py-3 rounded-full transition-all cursor-pointer shadow-sm ${
                        isAd
                          ? 'bg-[#5c6d48] hover:bg-[#4a5839] text-white'
                          : 'bg-white hover:bg-[#f6f2eb] text-[#2c3420]'
                      }`}
                    >
                      <span>{slide.ctaText}</span>
                      {slide.isExternal ? (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5" />
                      )}
                    </a>
                  </div>

                </div>

                {/* Ad Tag on top right if ad slot */}
                {isAd && (
                  <div className="absolute top-4 right-4 z-10 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-xs text-[10px] text-[#e0e8db] border border-white/20 uppercase tracking-widest">
                    Ad Space
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Manual Left/Right Controls */}
        <button
          onClick={handlePrev}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#2c3420] border border-white/60 flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 cursor-pointer shadow-sm"
          title="Geser ke kiri"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={handleNext}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-[#2c3420] border border-white/60 flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 cursor-pointer shadow-sm"
          title="Geser ke kanan"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Pagination Dots */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                currentIndex === idx
                  ? 'w-6 bg-white'
                  : 'w-1.5 bg-white/50 hover:bg-white/75'
              }`}
              title={`Slide ${idx + 1}`}
            />
          ))}
        </div>

      </div>
    </div>
  );
}
