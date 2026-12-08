'use client';

import React from 'react';
import type { TvBgPattern } from '@/lib/tv-config';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(10, 102, 255, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(10, 102, 255, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function BrandAmbientBackground({
  variant = 'admin',
  intensity,
  pattern = 'clean',
  accentColor = '#0A66FF',
  hasSidebar,
}: {
  variant?: 'tv' | 'admin';
  intensity?: 'highlight' | 'subtle' | 'off';
  pattern?: TvBgPattern;
  accentColor?: string;
  hasSidebar?: boolean;
}) {
  const isTv = variant === 'tv';
  const mode = intensity ?? (isTv ? 'highlight' : 'subtle');
  const offsetSidebar = hasSidebar ?? variant === 'admin';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Textura opcional de fundo (padrão = 'clean' liso, zero granulado) */}
      {pattern === 'gradient' && (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 75% 48% at 50% 0%, ${hexToRgba(
              accentColor,
              0.09
            )} 0%, transparent 72%)`,
          }}
        />
      )}

      {pattern === 'grid' && (
        <div
          className="line-grid absolute inset-0"
          style={{
            maskImage:
              'radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)',
            opacity: 0.45,
          }}
        />
      )}

      {pattern === 'dots' && (
        <div
          className="dot-grid absolute inset-0"
          style={{
            maskImage:
              'radial-gradient(ellipse 78% 68% at 50% 45%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 78% 68% at 50% 45%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)',
            opacity: 0.35,
          }}
        />
      )}

      {/* Marca d'água EntreGO perfeitamente centralizada na área útil */}
      {mode !== 'off' && (
        <div
          className={`absolute inset-0 flex items-center justify-center ${
            offsetSidebar ? 'lg:left-[240px]' : ''
          }`}
        >
          <div
            className={`relative ${
              isTv ? 'w-[56vw] max-w-[960px]' : 'w-[44vw] max-w-[640px]'
            } ${mode === 'highlight' ? 'animate-entrego-highlight' : 'animate-entrego-subtle'}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/entrego-watermark.png"
              alt=""
              draggable={false}
              className="h-auto w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
