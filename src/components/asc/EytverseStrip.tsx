'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, ExternalLink, ArrowUpRight, BookOpen } from 'lucide-react';
import type { EytversePost } from '@/app/api/eytverse-feed/route';
import { useLanguage } from '@/lib/i18n';

function formatPostDate(iso: string, isEn: boolean): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat(isEn ? 'en-US' : 'id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function EytverseStrip() {
  const { isEn } = useLanguage();
  const [posts, setPosts] = useState<EytversePost[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/eytverse-feed')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.posts?.length) {
          setPosts(data.posts);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="eytverse-strip"
      className="w-full py-12 lg:py-16 bg-[#f7f4ee] border-t border-[#e8dfd1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.22em] text-[#55623f] uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#6c7853]" />
              <span>Sister Universe • ASC × EYTverse</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif-luxury font-medium text-[#24291e]">
              {isEn ? 'Stories & Explorations on ' : 'Cerita & Eksplorasi di '}
              <span className="italic font-normal text-[#4a5438]">EYTverse</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#5f6655] max-w-2xl leading-relaxed">
              {isEn ? (
                <>
                  Creative universe of <strong className="text-[#24291e]">Erika Yumna Tiffany</strong> (Lala&apos;s sister) — bringing together AI explorations, visual experiments, music, and modern casual style at{' '}
                  <span className="font-medium text-[#3b442b]">eytverse.site</span>.
                </>
              ) : (
                <>
                  Semesta kreatif <strong className="text-[#24291e]">Erika Yumna Tiffany</strong> (adik Lala) — menyatukan eksplorasi AI, eksperimen visual, musik, dan gaya kasual modern di{' '}
                  <span className="font-medium text-[#3b442b]">eytverse.site</span>.
                </>
              )}
            </p>
          </div>

          <a
            href="https://www.eytverse.site/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start md:self-auto px-5 py-2.5 rounded-full bg-white hover:bg-[#4a5438] text-[#2c3420] hover:text-white border border-[#d9cfbf] hover:border-[#4a5438] text-xs font-semibold tracking-wider uppercase transition-all shadow-2xs shrink-0"
          >
            <span>{isEn ? 'Visit EYTverse' : 'Kunjungi EYTverse'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Live 3-Post Grid or Graceful Sister Banner */}
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {posts.map((post) => (
              <a
                key={post.id}
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl overflow-hidden bg-white border border-[#e5dcce] hover:border-[#9cab84] transition-all shadow-2xs hover:shadow-md flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full bg-[#efeae0] overflow-hidden">
                  {post.thumbnail ? (
                    <img
                      src={post.thumbnail}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#6b755b]">
                      <BookOpen className="w-7 h-7 stroke-1" />
                      <span className="text-[10px] tracking-widest uppercase font-semibold">
                        EYTverse Editorial
                      </span>
                    </div>
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-white/95 backdrop-blur-xs border border-[#e2d9ca] text-[#3e4a2d]">
                    {post.category}
                  </span>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    {post.published && (
                      <p className="text-[10px] font-medium tracking-wider uppercase text-[#7a836d]">
                        {formatPostDate(post.published, isEn)} • EYTverse
                      </p>
                    )}
                    <h3 className="font-serif-luxury text-base font-medium text-[#24291e] group-hover:text-[#4a5438] transition-colors line-clamp-2 leading-snug">
                      {post.title}
                    </h3>
                    {post.summary && (
                      <p className="text-xs text-[#636c58] line-clamp-2 font-light leading-relaxed">
                        {post.summary}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#f0e9dd] flex items-center justify-between text-[11px] font-semibold text-[#4a5438]">
                    <span>Baca di EYTverse</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <a
            href="https://www.eytverse.site/"
            target="_blank"
            rel="noopener noreferrer"
            className="group block rounded-2xl p-6 bg-white border border-[#e5dcce] hover:border-[#9cab84] transition-all shadow-2xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold tracking-widest uppercase text-[#55623f]">
                  {loaded ? '✦ Universe with a Soul' : 'Memuat artikel terbaru EYTverse...'}
                </p>
                <p className="font-serif-luxury text-lg text-[#24291e] group-hover:text-[#4a5438] transition-colors">
                  Jelajahi Artikel AI, Eksperimen Visual &amp; Musik Erika Yumna Tiffany di eytverse.site
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4a5438] shrink-0">
                <span>Buka EYTverse</span>
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </a>
        )}
      </div>
    </section>
  );
}
