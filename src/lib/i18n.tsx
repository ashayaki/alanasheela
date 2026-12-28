'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type Lang = 'id' | 'en';

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
  isEn: boolean;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'id',
  setLang: () => {},
  toggleLang: () => {},
  isEn: false,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('id');

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang')?.toLowerCase();
      if (urlLang === 'en' || urlLang === 'id') {
        setLangState(urlLang);
        localStorage.setItem('asc_lang', urlLang);
        document.documentElement.lang = urlLang;
        return;
      }

      const saved = localStorage.getItem('asc_lang');
      if (saved === 'en' || saved === 'id') {
        setLangState(saved);
        document.documentElement.lang = saved;
        return;
      }

      // Auto-detect browser language for first-time global vs Indonesian visitors
      const browserLang = (navigator.language || 'id').toLowerCase();
      const detected: Lang = browserLang.startsWith('id') || browserLang.startsWith('ms') ? 'id' : 'en';
      setLangState(detected);
      document.documentElement.lang = detected;
    } catch {
      // Fallback to default 'id'
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem('asc_lang', next);
      document.documentElement.lang = next;
    } catch {}
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'id' ? 'en' : 'id');
  }, [lang, setLang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, isEn: lang === 'en' }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

const EN_CATEGORY_LABELS: Record<string, string> = {
  all: 'All',
  tops: 'Tops',
  bottoms: 'Bottoms',
  'one-piece': 'One Piece / Set',
  hijab: 'Hijab',
  tas: 'Bags',
  sepatu: 'Shoes',
  accessories: 'Accessories',
  gamis: 'Gamis',
  abaya: 'Abaya',
  shopee: 'Shopee',
  amazon: 'Amazon',
  aliexpress: 'AliExpress',
};

const EN_SUBCATEGORY_LABELS: Record<string, string> = {
  blouse: 'Blouses',
  kemeja: 'Shirts',
  tunik: 'Tunics',
  inner: 'Innerwear',
  outer: 'Outerwear',
  rok: 'Skirts',
  'rok-plisket': 'Pleated',
  'rok-aline-flare': 'A-Line & Flare',
  'rok-susun-layer': 'Tiered & Layered',
  'rok-span-lurus': 'Straight & Pencil',
  celana: 'Pants',
  'celana-kulot': 'Culottes & Wide-Leg',
  'celana-straight': 'Straight Leg',
  'celana-cutbray': 'Flare & Bootcut',
  jeans: 'Jeans & Denim',
  'one-set': 'One Set',
  abaya: 'Abaya',
  gamis: 'Gamis / Maxi',
  'hijab-instan': 'Instant Hijab',
  pashmina: 'Pashmina',
  'segi-empat': 'Square Hijab',
  'shoulder-bag': 'Shoulder Bags',
  handbag: 'Handbags',
  'sling-bag': 'Sling Bags',
  'tote-bag': 'Tote Bags',
  'bucket-bag': 'Bucket Bags',
  clutch: 'Clutches',
  backpack: 'Backpacks',
  heels: 'Heels',
  flat: 'Flats',
  sneaker: 'Sneakers',
  'sandal-mules': 'Sandals & Mules',
  bros: 'Brooches',
  kacamata: 'Eyewear',
  belt: 'Belts',
  'jam-tangan': 'Watches',
  shawl: 'Shawls & Wraps',
};

const EN_PRODUCT_CATEGORY_LABELS: Record<string, string> = {
  Tops: 'Tops',
  Bottoms: 'Bottoms',
  Gamis: 'Gamis',
  Abaya: 'Abaya',
  Hijab: 'Hijab',
  Tas: 'Bags',
  Sepatu: 'Shoes',
  Aksesoris: 'Accessories',
};

export function translateCategoryLabel(id: string, fallback: string, lang: Lang): string {
  if (lang === 'id') return fallback;
  if (id === 'all' && fallback === 'Semua Koleksi') return 'All Collections';
  return EN_CATEGORY_LABELS[id] || fallback;
}

export function translateProductCategoryLabel(label: string, lang: Lang): string {
  if (lang === 'id') return label;
  return EN_PRODUCT_CATEGORY_LABELS[label] || label;
}

export function translateSubCategoryLabel(subId: string, fallback: string, lang: Lang): string {
  if (lang === 'id') return fallback;
  return EN_SUBCATEGORY_LABELS[subId] || fallback;
}

export function localizeMetaText(text: string, lang: Lang): string {
  if (lang === 'id' || !text) return text;
  return text
    .replace(/Cek pilihan ukuran & paket warna di Amazon/gi, 'Check sizes & bundle options on Amazon')
    .replace(/Cek pilihan ukuran di Amazon/gi, 'Check sizes on Amazon')
    .replace(/Cek pilihan ukuran di AliExpress/gi, 'Check sizes on AliExpress')
    .replace(/Cek pilihan ukuran di Shopee/gi, 'Check sizes on Shopee')
    .replace(/Cek ulasan di Amazon/gi, 'Check reviews on Amazon')
    .replace(/Cek ulasan di AliExpress/gi, 'Check reviews on AliExpress')
    .replace(/Cek ulasan di Shopee/gi, 'Check reviews on Shopee')
    .replace(/Cek pilihan warna di Amazon/gi, 'Check color options on Amazon')
    .replace(/Cek pilihan warna di AliExpress/gi, 'Check color options on AliExpress')
    .replace(/Cek pilihan warna di Shopee/gi, 'Check color options on Shopee')
    .replace(/Detail komposisi bahan lengkap dapat dicek di Amazon/gi, 'Full fabric details available on Amazon')
    .replace(/Detail bahan lengkap dapat dicek di Amazon/gi, 'Full fabric details available on Amazon')
    .replace(/Detail bahan lengkap dapat dicek di AliExpress/gi, 'Full fabric details available on AliExpress')
    .replace(/Detail bahan lengkap dapat dicek di Shopee/gi, 'Full fabric details available on Shopee');
}
