'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, Download, Share, PlusSquare, Smartphone, MoreVertical, ExternalLink, CheckCircle2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

const DISMISS_STORAGE_KEY = 'asc_pwa_banner_dismissed_at';
const DISMISS_DAYS = 7;

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isInAppBrowser, setIsInAppBrowser] = useState<boolean>(false);
  const [isBannerVisible, setIsBannerVisible] = useState<boolean>(false);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [justInstalled, setJustInstalled] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Register Service Worker cleanly
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    }

    const nav = window.navigator as Navigator & { standalone?: boolean };
    const ua = nav.userAgent || '';

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true;
    setIsInstalled(standalone);

    const ios = /iphone|ipad|ipod/i.test(ua);
    const inApp = /instagram|fban|fbav|tiktok|musical_ly|pinterest|line\/|whatsapp/i.test(ua);
    setIsIOS(ios);
    setIsInAppBrowser(inApp);

    // Check whether floating banner was recently dismissed
    let dismissedRecently = false;
    try {
      const dismissedAt = localStorage.getItem(DISMISS_STORAGE_KEY);
      if (dismissedAt) {
        const diffMs = Date.now() - Number(dismissedAt);
        if (diffMs < DISMISS_DAYS * 24 * 60 * 60 * 1000) {
          dismissedRecently = true;
        }
      }
    } catch {}

    if (!standalone && !dismissedRecently) {
      // Show subtle install bar slightly after load so first paint stays ultra clean
      const timer = setTimeout(() => setIsBannerVisible(true), 1800);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setIsBannerVisible(false);
      setIsGuideOpen(false);
      setJustInstalled(true);
      setTimeout(() => setJustInstalled(false), 4500);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const dismissBanner = useCallback(() => {
    setIsBannerVisible(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {}
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setDeferredPrompt(null);
          setIsBannerVisible(false);
        }
        return;
      } catch {
        // Fallback to visual guide modal if native prompt fails
      }
    }
    setIsGuideOpen(true);
  }, [deferredPrompt]);

  return {
    isInstalled,
    canNativeInstall: Boolean(deferredPrompt),
    isIOS,
    isInAppBrowser,
    isBannerVisible,
    isGuideOpen,
    justInstalled,
    dismissBanner,
    triggerInstall,
    openGuide: () => setIsGuideOpen(true),
    closeGuide: () => setIsGuideOpen(false),
  };
}

interface PwaInstallUiProps {
  isInstalled: boolean;
  isIOS: boolean;
  isInAppBrowser: boolean;
  isBannerVisible: boolean;
  isGuideOpen: boolean;
  justInstalled: boolean;
  onDismissBanner: () => void;
  onTriggerInstall: () => void;
  onCloseGuide: () => void;
}

export function PwaInstallUi({
  isInstalled,
  isIOS,
  isInAppBrowser,
  isBannerVisible,
  isGuideOpen,
  justInstalled,
  onDismissBanner,
  onTriggerInstall,
  onCloseGuide,
}: PwaInstallUiProps) {
  return (
    <>
      {/* Installed Toast Feedback */}
      {justInstalled && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#2c3420] text-white text-xs font-medium shadow-xl flex items-center gap-2 border border-[#4a5438]">
          <CheckCircle2 className="w-4 h-4 text-[#a3c585]" />
          <span>ASC Lala berhasil disimpan di layar utama perangkatmu!</span>
        </div>
      )}

      {/* Subtle Floating Install Banner (Mobile & Desktop, dismissible) */}
      {!isInstalled && isBannerVisible && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-40">
          <div className="bg-white/95 backdrop-blur-md border border-[#ded5c6] rounded-2xl p-3.5 shadow-xl flex items-center gap-3">
            <img
              src="/icons/icon-192x192.png"
              alt="ASC Lala App Icon"
              className="w-11 h-11 rounded-xl border border-[#e5dcce] shrink-0 object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[#24291e] leading-tight truncate">
                Simpan ASC Lala di HP
              </p>
              <p className="text-[11px] text-[#636c58] leading-snug mt-0.5 line-clamp-1">
                Akses 1 ketuk dari layar utama seperti aplikasi
              </p>
            </div>
            <button
              type="button"
              onClick={onTriggerInstall}
              className="px-3.5 py-2 rounded-xl bg-[#4a5438] hover:bg-[#3b442b] text-white text-[11px] font-semibold tracking-wider uppercase shrink-0 transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Simpan</span>
            </button>
            <button
              type="button"
              onClick={onDismissBanner}
              className="p-1.5 rounded-full text-[#7c866d] hover:text-[#24291e] hover:bg-[#f4eee4] transition-colors cursor-pointer shrink-0"
              aria-label="Tutup banner simpan aplikasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Device-Specific Install Guide Modal */}
      {isGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          onClick={onCloseGuide}
        >
          <div
            className="relative w-full max-w-md bg-white border border-[#ded5c6] rounded-3xl overflow-hidden shadow-2xl text-[#24291e]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 bg-[#fbf9f5] border-b border-[#eae1d4] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/icons/icon-192x192.png"
                  alt="ASC Lala"
                  className="w-11 h-11 rounded-xl border border-[#ded5c6] shadow-2xs"
                />
                <div>
                  <h3 className="font-serif-luxury text-lg font-semibold text-[#24291e] leading-tight">
                    Simpan ASC Lala di HP
                  </h3>
                  <p className="text-[11px] text-[#636c58]">
                    Buka alanasheela.shop 1 ketuk seperti aplikasi
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseGuide}
                className="p-2 rounded-full hover:bg-[#f0eae0] text-[#555d48] hover:text-[#24291e] transition-colors cursor-pointer"
                aria-label="Tutup panduan"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4 text-xs text-[#424b37]">
              {isInAppBrowser ? (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-[#fff8eb] border border-[#f4d7a1] text-[#8a4b08] text-[11px] leading-relaxed">
                    Kamu sedang membuka halaman ini lewat browser bawaan media sosial (Instagram / TikTok / Pinterest). Agar bisa disimpan ke layar utama HP, ikuti 2 langkah cepat ini:
                  </div>
                  <ol className="space-y-2.5">
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#4a5438] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        1
                      </span>
                      <p className="leading-relaxed">
                        Ketuk ikon menu <strong className="text-[#24291e]">⋯ / ⋮</strong> di pojok layar, lalu pilih <strong className="text-[#24291e]">Buka di Browser (Chrome / Safari)</strong>{' '}
                        <ExternalLink className="w-3 h-3 inline text-[#4a5438]" />.
                      </p>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#4a5438] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        2
                      </span>
                      <p className="leading-relaxed">
                        Setelah terbuka di Chrome / Safari, ketuk kembali tombol <strong className="text-[#24291e]">Simpan di HP</strong> untuk menambahkan ikon <strong className="text-[#24291e]">ASC Lala</strong> ke layar utama.
                      </p>
                    </li>
                  </ol>
                </div>
              ) : isIOS ? (
                <ol className="space-y-3">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#4a5438] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <p className="leading-relaxed">
                      Di browser <strong className="text-[#24291e]">Safari</strong>, ketuk ikon <strong className="text-[#24291e]">Share</strong>{' '}
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#f4eee4] border border-[#ded5c6] text-[#24291e]">
                        <Share className="w-3 h-3" />
                      </span>{' '}
                      di bagian bawah layar iPhone/iPad.
                    </p>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#4a5438] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <p className="leading-relaxed">
                      Geser menu ke bawah lalu pilih{' '}
                      <strong className="text-[#24291e]">Tambah ke Layar Utama</strong>{' '}
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#f4eee4] border border-[#ded5c6] text-[#24291e]">
                        <PlusSquare className="w-3 h-3" />
                        <span>Add to Home Screen</span>
                      </span>.
                    </p>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#4a5438] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <p className="leading-relaxed">
                      Ketuk <strong className="text-[#24291e]">Tambah (Add)</strong> di pojok kanan atas. Ikon <strong className="text-[#24291e]">ASC Lala</strong> siap dibuka kapan saja seperti aplikasi!
                    </p>
                  </li>
                </ol>
              ) : (
                <ol className="space-y-3">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#4a5438] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <p className="leading-relaxed">
                      Ketuk ikon menu{' '}
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#f4eee4] border border-[#ded5c6] text-[#24291e]">
                        <MoreVertical className="w-3 h-3" />
                      </span>{' '}
                      di pojok kanan atas browser Chrome / Edge / Samsung Internet.
                    </p>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#4a5438] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <p className="leading-relaxed">
                      Pilih <strong className="text-[#24291e]">Tambahkan ke layar utama</strong> atau <strong className="text-[#24291e]">Install app</strong>.
                    </p>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#4a5438] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <p className="leading-relaxed">
                      Konfirmasi <strong className="text-[#24291e]">Instal / Tambahkan</strong>. Ikon <strong className="text-[#24291e]">ASC Lala</strong> akan tersimpan permanen di layar HP kamu dan katalog selalu otomatis ter-update!
                    </p>
                  </li>
                </ol>
              )}

              <div className="pt-2 border-t border-[#ede5d8] flex items-center justify-between text-[11px] text-[#717a66]">
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#4a5438]" />
                  <span>Ringan, gratis &amp; selalu update otomatis</span>
                </span>
                <button
                  type="button"
                  onClick={onCloseGuide}
                  className="px-4 py-2 rounded-xl bg-[#4a5438] hover:bg-[#3b442b] text-white font-semibold uppercase tracking-wider text-[10px] cursor-pointer transition-colors"
                >
                  Mengerti
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
