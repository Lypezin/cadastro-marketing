'use client';

import React from 'react';

export function BrandAmbientBackground({
  variant = 'admin',
  intensity,
}: {
  variant?: 'tv' | 'admin';
  intensity?: 'highlight' | 'subtle' | 'off';
}) {
  const isTv = variant === 'tv';
  const mode = intensity ?? (isTv ? 'highlight' : 'subtle');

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
            'radial-gradient(ellipse 78% 68% at 50% 42%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 78% 68% at 50% 42%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0) 100%)',
          opacity: isTv ? 0.55 : 0.35,
        }}
      />
      {/* Textura física de film-grain fixo */}
      <div className="film-grain absolute inset-0" />

      {mode !== 'off' && (
        <>
          {/* Vinheta atmosférica ultra-sutil em Azul EntreGO */}
          <div
            className="absolute -right-[10vw] -top-[18vh] h-[55vh] w-[55vw] rounded-full blur-[140px]"
            style={{
              background: 'rgba(10, 102, 255, 0.085)',
              opacity: mode === 'highlight' ? 1 : 0.5,
            }}
          />

          {/* Anéis arquitetônicos concêntricos orbitando (profundidade cinematográfica) */}
          {isTv && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-orbit-slow relative h-[86vh] w-[86vh] rounded-full border border-dashed border-white/[0.035]">
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#0A66FF]/35" />
              </div>
              <div className="animate-orbit-reverse absolute h-[62vh] w-[62vh] rounded-full border border-white/[0.028]">
                <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white/25" />
              </div>
            </div>
          )}

          {/* Marca d'água EntreGO animada (GPU breath + varredura diagonal de luz) */}
          <div
            className={`absolute flex items-center justify-center ${
              isTv
                ? 'inset-0'
                : 'bottom-[-3vh] right-[-1vw] w-[38vw] max-w-[620px]'
            }`}
          >
            <div
              className={`relative ${
                isTv ? 'w-[58vw] max-w-[1040px]' : 'w-full'
              } ${mode === 'highlight' ? 'animate-entrego-highlight' : 'animate-entrego-subtle'}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/entrego-watermark.png"
                alt=""
                draggable={false}
                className="h-auto w-full object-contain"
              />
              <div
                className="animate-light-sweep absolute inset-y-[-40%] w-[26%] blur-2xl"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(10, 102, 255, 0.55) 50%, transparent 100%)',
                }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
