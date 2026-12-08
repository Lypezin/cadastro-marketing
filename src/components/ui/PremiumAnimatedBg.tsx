'use client';

import React, { useEffect, useRef } from 'react';
import type { TvBgIntensity, TvBgMotion, TvBgPattern } from '@/lib/tv-config';

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function parseHex(hex: string, fallback: Rgb): Rgb {
  const clean = (hex || '').replace('#', '');
  if (clean.length !== 6) return fallback;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return fallback;
  return { r, g, b };
}

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return {
    r: Math.round(a.r + (b.r - a.r) * t),
    g: Math.round(a.g + (b.g - a.g) * t),
    b: Math.round(a.b + (b.b - a.b) * t),
  };
}

function rgba(c: Rgb, alpha: number): string {
  return `rgba(${c.r},${c.g},${c.b},${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

const SPEED_MULT: Record<TvBgMotion, number> = {
  slow: 0.55,
  normal: 1.0,
  fast: 1.75,
};

const INTENSITY_MULT: Record<TvBgIntensity, number> = {
  subtle: 0.65,
  balanced: 1.0,
  vivid: 1.42,
};

const BEAM_PATHS: Array<{ d: string; dur: number; delay: number; useSecondary: boolean; width: number }> = [
  { d: 'M-120 760 C 260 660, 520 340, 1560 120', dur: 11.5, delay: -1.8, useSecondary: false, width: 1.8 },
  { d: 'M-100 620 C 340 540, 620 260, 1560 40', dur: 13.8, delay: -6.2, useSecondary: true, width: 1.5 },
  { d: 'M-140 860 C 320 720, 740 480, 1580 260', dur: 12.6, delay: -4.1, useSecondary: false, width: 1.6 },
  { d: 'M-80 420 C 360 390, 760 220, 1560 -40', dur: 15.2, delay: -9.4, useSecondary: true, width: 1.4 },
  { d: 'M-120 220 C 300 320, 720 460, 1580 780', dur: 14.0, delay: -3.2, useSecondary: false, width: 1.7 },
  { d: 'M-100 80 C 380 220, 820 380, 1560 640', dur: 12.2, delay: -7.5, useSecondary: true, width: 1.5 },
  { d: 'M80 -80 C 360 260, 640 540, 1340 980', dur: 16.0, delay: -5.0, useSecondary: false, width: 1.4 },
  { d: 'M340 -80 C 600 220, 860 520, 1540 940', dur: 13.0, delay: -10.8, useSecondary: true, width: 1.5 },
  { d: 'M-120 510 C 420 470, 880 510, 1580 390', dur: 11.0, delay: -2.4, useSecondary: false, width: 1.6 },
  { d: 'M-100 920 C 420 790, 920 620, 1560 460', dur: 14.6, delay: -8.1, useSecondary: true, width: 1.4 },
  { d: 'M180 980 C 520 640, 860 340, 1360 -80', dur: 12.8, delay: -6.7, useSecondary: false, width: 1.7 },
  { d: 'M540 980 C 820 680, 1060 380, 1520 -60', dur: 15.6, delay: -11.3, useSecondary: true, width: 1.3 },
];

function BeamsSvgLayer({
  primaryColor,
  secondaryColor,
  motion,
  bgIntensity,
  isLight,
}: {
  primaryColor: string;
  secondaryColor: string;
  motion: TvBgMotion;
  bgIntensity: TvBgIntensity;
  isLight: boolean;
}) {
  const speed = SPEED_MULT[motion] || 1;
  const mult = INTENSITY_MULT[bgIntensity] || 1;
  const railOpacity = Math.min(0.24, (isLight ? 0.085 : 0.075) * mult);
  const pulseOpacity = Math.min(0.95, (isLight ? 0.55 : 0.72) * mult);
  const haloOpacity = Math.min(0.45, (isLight ? 0.18 : 0.24) * mult);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 68% 48% at 50% 42%, ${rgba(
            parseHex(primaryColor, { r: 10, g: 102, b: 255 }),
            (isLight ? 0.06 : 0.1) * mult
          )} 0%, transparent 72%)`,
        }}
      />
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="admin-beam-grad-p" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.1" />
            <stop offset="50%" stopColor={primaryColor} stopOpacity="1" />
            <stop offset="100%" stopColor={secondaryColor} stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="admin-beam-grad-s" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.1" />
            <stop offset="50%" stopColor={secondaryColor} stopOpacity="1" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0.4" />
          </linearGradient>
        </defs>

        {/* Trilhos arquitetônicos estáticos */}
        {BEAM_PATHS.map((b, idx) => (
          <path
            key={`rail-${idx}`}
            d={b.d}
            stroke={isLight ? '#0F172A' : '#FFFFFF'}
            strokeOpacity={railOpacity}
            strokeWidth={1}
          />
        ))}

        {/* Halo suave acompanhando os feixes */}
        {BEAM_PATHS.map((b, idx) => (
          <path
            key={`halo-${idx}`}
            d={b.d}
            stroke={b.useSecondary ? secondaryColor : primaryColor}
            strokeOpacity={haloOpacity}
            strokeWidth={b.width * 3.2}
            strokeLinecap="round"
            pathLength={1000}
            className="animate-svg-beam"
            style={{
              strokeDasharray: '150 850',
              animationDuration: `${(b.dur / speed).toFixed(2)}s`,
              animationDelay: `${(b.delay / speed).toFixed(2)}s`,
            }}
          />
        ))}

        {/* Feixes luminosos principais */}
        {BEAM_PATHS.map((b, idx) => (
          <path
            key={`beam-${idx}`}
            d={b.d}
            stroke={b.useSecondary ? 'url(#admin-beam-grad-s)' : 'url(#admin-beam-grad-p)'}
            strokeOpacity={pulseOpacity}
            strokeWidth={b.width}
            strokeLinecap="round"
            pathLength={1000}
            className="animate-svg-beam"
            style={{
              strokeDasharray: '140 860',
              animationDuration: `${(b.dur / speed).toFixed(2)}s`,
              animationDelay: `${(b.delay / speed).toFixed(2)}s`,
            }}
          />
        ))}
      </svg>
    </div>
  );
}

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  secondary: boolean;
}

function createConstellationNodes(count: number): NodeParticle[] {
  const nodes: NodeParticle[] = [];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const speed = 0.00018 + rand() * 0.00028;
    nodes.push({
      x: rand(),
      y: rand(),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 1.5 + rand() * 2.1,
      phase: rand() * Math.PI * 2,
      secondary: i % 3 === 1,
    });
  }
  return nodes;
}

export function PremiumAnimatedBg({
  pattern,
  primaryColor,
  secondaryColor,
  motion,
  bgIntensity,
  isLight = false,
}: {
  pattern: TvBgPattern;
  primaryColor: string;
  secondaryColor: string;
  motion: TvBgMotion;
  bgIntensity: TvBgIntensity;
  isLight?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (
      pattern !== 'silk' &&
      pattern !== 'aurora' &&
      pattern !== 'constellation' &&
      pattern !== 'grid-flow' &&
      pattern !== 'mesh-pulse'
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pRgb = parseHex(primaryColor, { r: 10, g: 102, b: 255 });
    const sRgb = parseHex(secondaryColor, { r: 16, g: 185, b: 129 });
    const mRgb = mixRgb(pRgb, sRgb, 0.5);
    const speed = SPEED_MULT[motion] || 1.0;
    const mult = INTENSITY_MULT[bgIntensity] || 1.0;
    const isFluid = pattern === 'aurora' || pattern === 'silk' || pattern === 'mesh-pulse';

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 1;
    let height = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const cssW = Math.max(320, rect.width || window.innerWidth || 1280);
      const cssH = Math.max(240, rect.height || window.innerHeight || 720);
      if (isFluid) {
        const scale = Math.min(0.6, 960 / cssW, 540 / cssH);
        width = Math.max(320, Math.round(cssW * scale));
        height = Math.max(180, Math.round(cssH * scale));
      } else {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const scale = Math.min(dpr, 1440 / cssW, 860 / cssH);
        width = Math.max(360, Math.round(cssW * scale));
        height = Math.max(240, Math.round(cssH * scale));
      }
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    resize();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(resize);
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }

    const nodes = pattern === 'constellation' ? createConstellationNodes(46) : [];
    let rafId = 0;
    let t = 12.5; // fase inicial rica já no frame 0
    let lastTs = 0;

    const drawSilk = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';

      // Fundo atmosférico suave de base para ancorar as ondas
      const baseGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        0,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.68
      );
      baseGlow.addColorStop(0, rgba(pRgb, (isLight ? 0.08 : 0.14) * mult));
      baseGlow.addColorStop(0.52, rgba(sRgb, (isLight ? 0.05 : 0.08) * mult));
      baseGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = baseGlow;
      ctx.fillRect(0, 0, width, height);

      const layers = 7;
      const step = Math.max(8, Math.round(width / 80));

      for (let l = 0; l < layers; l++) {
        const frac = l / (layers - 1);
        const col = mixRgb(pRgb, sRgb, frac);
        const baseY = height * (0.24 + frac * 0.58);
        const amp1 = height * (0.065 + (l % 3) * 0.022);
        const amp2 = height * (0.032 + ((l + 1) % 2) * 0.018);
        const freq1 = 0.0026 + l * 0.00045;
        const freq2 = 0.0052 - l * 0.00035;
        const phase1 = time * (0.52 + l * 0.08) + l * 1.15;
        const phase2 = -time * (0.38 + l * 0.06) + l * 2.1;

        ctx.beginPath();
        for (let x = -step; x <= width + step; x += step) {
          const nx = x / width;
          const envelope = 0.55 + 0.45 * Math.sin(nx * Math.PI);
          const y =
            baseY +
            (Math.sin(x * freq1 + phase1) * amp1 + Math.cos(x * freq2 + phase2) * amp2) * envelope;
          if (x === -step) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        // Preenchimento translúcido de seda abaixo da crista
        ctx.save();
        ctx.lineTo(width + step, height + 20);
        ctx.lineTo(-step, height + 20);
        ctx.closePath();
        const fillGrad = ctx.createLinearGradient(0, baseY - amp1 * 1.4, 0, baseY + height * 0.36);
        fillGrad.addColorStop(0, rgba(col, (isLight ? 0.14 : 0.19) * mult));
        fillGrad.addColorStop(0.45, rgba(col, (isLight ? 0.05 : 0.065) * mult));
        fillGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fillGrad;
        ctx.fill();
        ctx.restore();

        // Halo luminoso na crista da seda
        ctx.strokeStyle = rgba(col, (isLight ? 0.16 : 0.22) * mult);
        ctx.lineWidth = 4.5;
        ctx.stroke();

        // Fio principal nítido da seda
        ctx.strokeStyle = rgba(col, (isLight ? 0.34 : 0.48) * mult);
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    };

    const drawAurora = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';

      const orbs = [
        { cx: 0.26, cy: 0.28, rx: 0.2, ry: 0.16, fx: 0.34, fy: 0.27, px: 0.2, py: 1.1, rad: 0.58, col: pRgb, a: 0.34 },
        { cx: 0.74, cy: 0.72, rx: 0.22, ry: 0.18, fx: 0.29, fy: 0.38, px: 2.3, py: 0.4, rad: 0.62, col: sRgb, a: 0.30 },
        { cx: 0.78, cy: 0.24, rx: 0.18, ry: 0.17, fx: 0.41, fy: 0.24, px: 4.1, py: 2.2, rad: 0.50, col: mRgb, a: 0.26 },
        { cx: 0.22, cy: 0.78, rx: 0.17, ry: 0.15, fx: 0.26, fy: 0.33, px: 1.5, py: 3.8, rad: 0.52, col: sRgb, a: 0.22 },
        { cx: 0.52, cy: 0.46, rx: 0.24, ry: 0.14, fx: 0.21, fy: 0.44, px: 3.1, py: 1.7, rad: 0.54, col: pRgb, a: 0.24 },
        { cx: 0.48, cy: 0.16, rx: 0.26, ry: 0.12, fx: 0.36, fy: 0.19, px: 5.2, py: 0.9, rad: 0.46, col: mRgb, a: 0.20 },
      ];

      const maxDim = Math.max(width, height);
      const lightScale = isLight ? 0.62 : 1.0;

      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        const x = (o.cx + Math.sin(time * o.fx + o.px) * o.rx) * width;
        const y = (o.cy + Math.cos(time * o.fy + o.py) * o.ry) * height;
        const r = maxDim * o.rad;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgba(o.col, o.a * lightScale * mult));
        g.addColorStop(0.42, rgba(o.col, o.a * 0.42 * lightScale * mult));
        g.addColorStop(0.75, rgba(o.col, o.a * 0.1 * lightScale * mult));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.globalCompositeOperation = 'source-over';
    };

    const drawConstellation = (time: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);

      // Brilho central discreto
      const amb = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        0,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.65
      );
      amb.addColorStop(0, rgba(pRgb, (isLight ? 0.06 : 0.095) * mult));
      amb.addColorStop(0.55, rgba(sRgb, (isLight ? 0.03 : 0.05) * mult));
      amb.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = amb;
      ctx.fillRect(0, 0, width, height);

      const moveScale = dt * 60 * speed;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx * moveScale;
        n.y += n.vy * moveScale;
        if (n.x < -0.04) n.x = 1.04;
        if (n.x > 1.04) n.x = -0.04;
        if (n.y < -0.04) n.y = 1.04;
        if (n.y > 1.04) n.y = -0.04;
      }

      const maxDist = Math.min(width, height) * 0.3;
      const maxDistSq = maxDist * maxDist;
      const pStroke = isLight ? pRgb : mixRgb(pRgb, { r: 255, g: 255, b: 255 }, 0.32);
      const sStroke = isLight ? sRgb : mixRgb(sRgb, { r: 255, g: 255, b: 255 }, 0.25);
      const mStroke = mixRgb(pStroke, sStroke, 0.5);

      // Conexões vetoriais entre nós próximos
      ctx.lineWidth = 1.25;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ax = a.x * width;
        const ay = a.y * height;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = ax - b.x * width;
          const dy = ay - b.y * height;
          const dSq = dx * dx + dy * dy;
          if (dSq < maxDistSq) {
            const ratio = 1 - Math.sqrt(dSq) / maxDist;
            const alpha = Math.pow(ratio, 1.5) * (isLight ? 0.36 : 0.52) * mult;
            const col = a.secondary && b.secondary ? sStroke : a.secondary || b.secondary ? mStroke : pStroke;
            ctx.strokeStyle = rgba(col, alpha);
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(b.x * width, b.y * height);
            ctx.stroke();
          }
        }
      }

      // Nós luminosos + halo suave
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const x = n.x * width;
        const y = n.y * height;
        const pulse = 0.78 + 0.22 * Math.sin(time * 1.6 + n.phase);
        const col = n.secondary ? sStroke : pStroke;

        const halo = ctx.createRadialGradient(x, y, 0, x, y, n.radius * 5.8);
        halo.addColorStop(0, rgba(col, (isLight ? 0.3 : 0.48) * pulse * mult));
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, n.radius * 5.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = rgba(col, (isLight ? 0.78 : 0.96) * pulse * mult);
        ctx.beginPath();
        ctx.arc(x, y, n.radius * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawHorizonGrid = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const horizonY = height * 0.36;
      const vpX = width * 0.5;
      const floorH = height - horizonY;
      const pLine = isLight ? pRgb : mixRgb(pRgb, { r: 255, g: 255, b: 255 }, 0.34);
      const sLine = isLight ? sRgb : mixRgb(sRgb, { r: 255, g: 255, b: 255 }, 0.22);

      // Brilho atmosférico no horizonte
      const glow = ctx.createRadialGradient(vpX, horizonY, 0, vpX, horizonY, width * 0.65);
      glow.addColorStop(0, rgba(pLine, (isLight ? 0.2 : 0.36) * mult));
      glow.addColorStop(0.38, rgba(sLine, (isLight ? 0.1 : 0.16) * mult));
      glow.addColorStop(0.75, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Linha nítida do horizonte
      const hLine = ctx.createLinearGradient(0, horizonY, width, horizonY);
      hLine.addColorStop(0, 'rgba(0,0,0,0)');
      hLine.addColorStop(0.22, rgba(pLine, (isLight ? 0.28 : 0.48) * mult));
      hLine.addColorStop(0.5, rgba(sLine, (isLight ? 0.4 : 0.68) * mult));
      hLine.addColorStop(0.78, rgba(pLine, (isLight ? 0.28 : 0.48) * mult));
      hLine.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.strokeStyle = hLine;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // Meridianos em perspectiva 3D
      const cols = 18;
      ctx.lineWidth = 1.15;
      for (let i = -cols; i <= cols; i++) {
        const bx = vpX + i * (width / 11);
        const distFromCenter = Math.abs(i) / cols;
        const alpha = (1 - distFromCenter * 0.52) * (isLight ? 0.28 : 0.44) * mult;
        const grad = ctx.createLinearGradient(vpX, horizonY, bx, height);
        grad.addColorStop(0, rgba(pLine, alpha * 0.22));
        grad.addColorStop(0.35, rgba(pLine, alpha * 0.85));
        grad.addColorStop(1, rgba(pLine, alpha));
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(vpX + i * (width / 120), horizonY);
        ctx.lineTo(bx, height);
        ctx.stroke();
      }

      // Linhas horizontais avançando em profundidade exponencial
      const rows = 14;
      const offset = (time * 0.22) % 1;
      for (let r = 0; r < rows; r++) {
        const raw = (r + offset) / rows;
        const depth = Math.pow(raw, 2.35);
        const y = horizonY + depth * floorH;
        const alpha = Math.sin(raw * Math.PI) * (isLight ? 0.34 : 0.5) * mult;
        ctx.strokeStyle = rgba(r % 4 === 0 ? sLine : pLine, alpha);
        ctx.lineWidth = 0.95 + depth * 1.25;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Pulsos viajando pelas faixas de perspectiva
      const lanes = [-5, -2, 0, 2, 5, 8];
      for (let k = 0; k < lanes.length; k++) {
        const lane = lanes[k];
        const prog = (time * (0.28 + (k % 3) * 0.06) + k * 0.19) % 1;
        const depth = Math.pow(prog, 2.35);
        const x0 = vpX + lane * (width / 120);
        const x1 = vpX + lane * (width / 11);
        const px = x0 + (x1 - x0) * depth;
        const py = horizonY + depth * floorH;
        const pCol = k % 2 === 0 ? sLine : pLine;
        const pr = 2.4 + depth * 3.6;

        const pg = ctx.createRadialGradient(px, py, 0, px, py, pr * 5);
        pg.addColorStop(0, rgba(pCol, (isLight ? 0.52 : 0.82) * mult));
        pg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, pr * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawSpotlights = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';
      const lightScale = isLight ? 0.65 : 1.0;

      const drawCone = (
        ox: number,
        oy: number,
        angle: number,
        spread: number,
        len: number,
        col: Rgb,
        alpha: number
      ) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(angle - spread) * len, oy + Math.sin(angle - spread) * len);
        ctx.lineTo(ox + Math.cos(angle + spread) * len, oy + Math.sin(angle + spread) * len);
        ctx.closePath();

        const tx = ox + Math.cos(angle) * len;
        const ty = oy + Math.sin(angle) * len;
        const grad = ctx.createLinearGradient(ox, oy, tx, ty);
        grad.addColorStop(0, rgba(col, alpha * lightScale * mult));
        grad.addColorStop(0.45, rgba(col, alpha * 0.48 * lightScale * mult));
        grad.addColorStop(0.85, rgba(col, alpha * 0.08 * lightScale * mult));
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      };

      const diag = Math.sqrt(width * width + height * height) * 1.25;
      const a1 = 0.66 + Math.sin(time * 0.42) * 0.22;
      const a2 = Math.PI - 0.66 + Math.cos(time * 0.36 + 0.8) * 0.22;
      const a3 = Math.PI * 0.5 + Math.sin(time * 0.28 + 1.9) * 0.32;

      drawCone(width * 0.08, -height * 0.12, a1, 0.34, diag, pRgb, 0.28);
      drawCone(width * 0.08, -height * 0.12, a1, 0.14, diag * 0.92, pRgb, 0.22);
      drawCone(width * 0.92, -height * 0.12, a2, 0.34, diag, sRgb, 0.26);
      drawCone(width * 0.92, -height * 0.12, a2, 0.14, diag * 0.92, sRgb, 0.20);
      drawCone(width * 0.5, -height * 0.15, a3, 0.26, diag * 0.85, mRgb, 0.15);

      ctx.globalCompositeOperation = 'source-over';
    };

    const renderFrame = (time: number, dt: number) => {
      if (pattern === 'silk') drawSilk(time);
      else if (pattern === 'aurora') drawAurora(time);
      else if (pattern === 'constellation') drawConstellation(time, dt);
      else if (pattern === 'grid-flow') drawHorizonGrid(time);
      else if (pattern === 'mesh-pulse') drawSpotlights(time);
    };

    if (reducedMotion) {
      renderFrame(t, 0.016);
    } else {
      const tick = (now: number) => {
        if (!document.hidden) {
          const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 0.016;
          lastTs = now;
          t += dt * speed;
          renderFrame(t, dt);
        } else {
          lastTs = 0;
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
    };
  }, [pattern, primaryColor, secondaryColor, motion, bgIntensity, isLight]);

  if (pattern === 'beams') {
    return (
      <BeamsSvgLayer
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
        motion={motion}
        bgIntensity={bgIntensity}
        isLight={isLight}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
      style={{ display: 'block' }}
    />
  );
}
