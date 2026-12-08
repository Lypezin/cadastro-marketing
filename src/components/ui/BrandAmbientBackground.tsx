'use client';

import React from 'react';
import type { TvBgMotion, TvBgPattern } from '@/lib/tv-config';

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

const MOTION_DURATION: Record<TvBgMotion, string> = {
  slow: '34s',
  normal: '22s',
  fast: '13s',
};

export function BrandAmbientBackground({
  variant = 'admin',
  intensity,
  pattern = 'clean',
  accentColor = '#0A66FF',
  secondaryColor = '#10B981',
  motion = 'normal',
  hasSidebar,
}: {
  variant?: 'tv' | 'admin';
  intensity?: 'highlight' | 'subtle' | 'off';
  pattern?: TvBgPattern;
  accentColor?: string;
  secondaryColor?: string;
  motion?: TvBgMotion;
  hasSidebar?: boolean;
}) {
  const isTv = variant === 'tv';
  const mode = intensity ?? (isTv ? 'highlight' : 'subtle');
  const offsetSidebar = hasSidebar ?? variant === 'admin';
  const duration = MOTION_DURATION[motion] || '22s';

  const motionStyle = {
    '--bg-motion-duration': duration,
  } as React.CSSProperties;

  return (
    <div
      aria-hidden="true"
      style={motionStyle}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Fundos estáticos opcionais */}
      {pattern === 'gradient' && (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 75% 48% at 50% 0%, ${hexToRgba(
              accentColor,
              0.12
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

      {/* Fundos animados GPU-suaves */}
      {pattern === 'aurora' && (
        <>
          <div
            className="animate-bg-aurora-a absolute -top-[18%] -left-[10%] h-[78vh] w-[72vw]"
            style={{
              background: `radial-gradient(circle at center, ${hexToRgba(
                accentColor,
                0.15
              )} 0%, ${hexToRgba(accentColor, 0.05)} 38%, transparent 70%)`,
            }}
          />
          <div
            className="animate-bg-aurora-b absolute -right-[10%] -bottom-[18%] h-[74vh] w-[68vw]"
            style={{
              background: `radial-gradient(circle at center, ${hexToRgba(
                secondaryColor,
                0.13
              )} 0%, ${hexToRgba(secondaryColor, 0.04)} 38%, transparent 70%)`,
            }}
          />
        </>
      )}

      {pattern === 'grid-flow' && (
        <>
          <div
            className="line-grid animate-bg-grid-flow absolute inset-0"
            style={{
              maskImage:
                'radial-gradient(ellipse 84% 76% at 50% 45%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 84% 76% at 50% 45%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0) 100%)',
              opacity: 0.55,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 70% 42% at 50% 0%, ${hexToRgba(
                accentColor,
                0.1
              )} 0%, transparent 70%)`,
            }}
          />
        </>
      )}

      {pattern === 'mesh-pulse' && (
        <div
          className="animate-bg-mesh absolute -inset-[18%]"
          style={{
            background: `linear-gradient(125deg, transparent 15%, ${hexToRgba(
              accentColor,
              0.12
            )} 38%, ${hexToRgba(secondaryColor, 0.1)} 58%, transparent 82%)`,
          }}
        />
      )}

      {pattern === 'beams' && (
        <div
          className="animate-bg-beams absolute -inset-y-[10%] -inset-x-[25%]"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${hexToRgba(
              accentColor,
              0.085
            )} 16%, transparent 32%, ${hexToRgba(
              secondaryColor,
              0.07
            )} 52%, transparent 68%, ${hexToRgba(accentColor, 0.08)} 84%, transparent 100%)`,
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
