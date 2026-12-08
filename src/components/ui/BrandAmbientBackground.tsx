'use client';

import React from 'react';

export function BrandAmbientBackground({
  variant = 'admin',
}: {
  variant?: 'tv' | 'admin';
}) {
  const isTv = variant === 'tv';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Grade arquitetônica mascarada */}
      <div
        className="dot-grid absolute inset-0"
        style={{
          maskImage:
            'radial-gradient(ellipse 75% 65% at 50% 42%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 65% at 50% 42%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)',
          opacity: isTv ? 0.55 : 0.35,
        }}
      />

      {/* Sutilíssima vinheta de profundidade em Azul EntreGO no topo-direita */}
      <div
        className="absolute -right-[12vw] -top-[18vh] h-[55vh] w-[55vw] rounded-full blur-[130px]"
        style={{
          background: 'rgba(10, 102, 255, 0.085)',
          opacity: isTv ? 0.9 : 0.55,
        }}
      />

      {/* Marca d'água EntreGO animada (respiração GPU + varredura de luz elegante) */}
      <div
        className={`absolute flex items-center justify-center ${
          isTv
            ? 'inset-0'
            : 'bottom-[-4vh] right-[-2vw] w-[42vw] max-w-[680px]'
        }`}
      >
        <div
          className={`relative ${
            isTv ? 'w-[62vw] max-w-[1100px]' : 'w-full'
          } ${isTv ? 'animate-entrego-tv' : 'animate-entrego-admin'}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/entrego-watermark.png"
            alt=""
            draggable={false}
            className="h-auto w-full object-contain"
          />
          {/* Feixe de luz diagonal sutil sobre a marca */}
          <div
            className="animate-light-sweep absolute inset-y-[-40%] w-[28%] blur-2xl"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(10, 102, 255, 0.55) 50%, transparent 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
