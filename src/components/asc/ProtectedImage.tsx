'use client';

import React, { useState, useRef } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

interface ProtectedImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  onClick?: () => void;
}

/**
 * Amazon-style protected image wrapper:
 * Blocks right-click ("Open image in new tab" / "Save image as"),
 * blocks drag-to-tab, and disables iOS/Android long-press image callout.
 */
export function ProtectedImage({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-contain object-center',
  loading = 'lazy',
  onClick,
}: ProtectedImageProps) {
  return (
    <div
      className={`relative overflow-hidden img-protected ${className}`}
      style={{ WebkitTouchCallout: 'none' }}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      onClick={onClick}
    >
      <img
        src={src}
        alt={alt}
        loading={loading}
        draggable={false}
        className={`pointer-events-none select-none ${imgClassName}`}
      />
      {/* Transparent shield prevents direct interaction with the <img> element */}
      <div
        className="absolute inset-0 z-[1] bg-transparent"
        aria-hidden="true"
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      />
    </div>
  );
}

interface ZoomableProductImageProps {
  src: string;
  alt: string;
  badge?: string;
  className?: string;
  imgClassName?: string;
}

/**
 * Amazon-style in-shop zoomable product viewer:
 * - Shows full uncropped product (9:16 friendly via object-contain)
 * - Hover on desktop zooms smoothly (2.15x) following the cursor
 * - Click / Tap toggles locked zoom (2.5x) and lets users pan on mobile & desktop
 * - Completely blocks right-click, drag, open-in-new-tab, and mobile long-press save
 */
export function ZoomableProductImage({
  src,
  alt,
  badge,
  className = '',
  imgClassName = 'w-full h-full object-contain object-center',
}: ZoomableProductImageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isEn } = useLanguage();
  const [isHoverZoom, setIsHoverZoom] = useState(false);
  const [isLockedZoom, setIsLockedZoom] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const isZoomed = isLockedZoom || isHoverZoom;
  const zoomScale = isLockedZoom ? 2.5 : isHoverZoom ? 2.15 : 1;

  const updateOriginFromPoint = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    updateOriginFromPoint(e.clientX, e.clientY);
    if (!isLockedZoom) {
      setIsHoverZoom(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHoverZoom(false);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isLockedZoom) return;
    const touch = e.touches[0];
    if (touch) {
      updateOriginFromPoint(touch.clientX, touch.clientY);
    }
  };

  const handleToggleLockZoom = (e: React.MouseEvent<HTMLDivElement | HTMLButtonElement>) => {
    e.stopPropagation();
    if (!isLockedZoom && 'clientX' in e) {
      updateOriginFromPoint(e.clientX, e.clientY);
    }
    setIsLockedZoom((prev) => !prev);
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden img-protected ${
        isLockedZoom ? 'cursor-zoom-out touch-none' : 'cursor-zoom-in'
      } ${className}`}
      style={{ WebkitTouchCallout: 'none' }}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchMove={handleTouchMove}
      onClick={handleToggleLockZoom}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        style={{
          transform: `scale(${zoomScale})`,
          transformOrigin: `${origin.x}% ${origin.y}%`,
        }}
        className={`${imgClassName} pointer-events-none select-none transition-transform duration-150 ease-out will-change-transform`}
      />

      {/* Full-surface transparent shield prevents opening raw image in new tab */}
      <div
        className="absolute inset-0 z-10 bg-transparent"
        aria-hidden="true"
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      />

      {/* Top-Left Product Badge */}
      {badge && (
        <span className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-white/95 backdrop-blur-md border border-[#cdd8bf] text-[#3e4a2d] shadow-sm pointer-events-none">
          {badge}
        </span>
      )}

      {/* Bottom-Right In-Shop Zoom Control Pill */}
      <button
        type="button"
        onClick={handleToggleLockZoom}
        className="absolute bottom-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#24291e]/80 hover:bg-[#24291e] text-white backdrop-blur-md text-[11px] font-medium tracking-wide shadow-md transition-all cursor-pointer"
        aria-label={
          isLockedZoom
            ? isEn
              ? 'Zoom out image'
              : 'Perkecil gambar'
            : isEn
            ? 'Zoom in image'
            : 'Perbesar gambar'
        }
      >
        {isLockedZoom ? (
          <>
            <ZoomOut className="w-3.5 h-3.5" />
            <span>Reset Zoom</span>
          </>
        ) : (
          <>
            <ZoomIn className="w-3.5 h-3.5" />
            <span>
              {isZoomed
                ? isEn
                  ? 'Click to Lock Zoom'
                  : 'Klik untuk Kunci Zoom'
                : 'Zoom Detail'}
            </span>
          </>
        )}
      </button>
    </div>
  );
}
