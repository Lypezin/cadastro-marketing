'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  Columns3,
  ExternalLink,
  GripVertical,
  LayoutGrid,
  LayoutTemplate,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { cn } from '@/lib/cn';
import {
  DEFAULT_TV_CONFIG,
  TV_BG_PATTERNS,
  TV_KPI_CATALOG,
  TV_PANEL_CATALOG,
  TV_PRESETS,
  TV_PRIMARY_SWATCHES,
  TV_SECONDARY_SWATCHES,
  TV_SPAN_OPTIONS,
  TV_THEME_CATALOG,
  autoBalanceSlideSlots,
  computeSlideGridUsage,
  defaultKpiSlot,
  getTvCapacity,
  type TvBgIntensity,
  type TvBgMotion,
  type TvBgPattern,
  type TvBorderStyle,
  type TvCardRadius,
  type TvConfig,
  type TvFontScale,
  type TvKpiColorMode,
  type TvKpiId,
  type TvKpiSize,
  type TvKpiSlot,
  type TvKpiStyle,
  type TvLayoutPreset,
  type TvPanelAccent,
  type TvPanelId,
  type TvPanelRowSpan,
  type TvPanelSlot,
  type TvPanelSpan,
  type TvPanelVariant,
  type TvThemeMeta,
} from '@/lib/tv-config';

const SPAN_CLASS: Record<TvPanelSpan, string> = {
  3: 'col-span-3',
  4: 'col-span-4',
  6: 'col-span-6',
  8: 'col-span-8',
  9: 'col-span-9',
  12: 'col-span-12',
};

const ROW_SPAN_CLASS: Record<TvPanelRowSpan, string> = {
  1: 'row-span-1',
  2: 'row-span-2',
};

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

function syncMirrorPanels(cfg: TvConfig): TvConfig {
  const nextMode = cfg.slide2Slots.length === 0 ? 'single' : cfg.mode;
  const kpiSlots =
    Array.isArray(cfg.kpiSlots) && cfg.kpiSlots.length === cfg.kpis.length
      ? cfg.kpiSlots
      : cfg.kpis.map((id) => cfg.kpiSlots?.find((s) => s.id === id) || defaultKpiSlot(id));
  return {
    ...cfg,
    mode: nextMode,
    kpiSlots,
    kpis: kpiSlots.map((s) => s.id),
    slide1Panels: cfg.slide1Slots.map((s) => s.id),
    slide2Panels: cfg.slide2Slots.map((s) => s.id),
  };
}

function kpiGridColumns(kpiSlots: TvKpiSlot[], kpiLayout: TvConfig['kpiLayout']): string {
  const hasCustomSize = kpiSlots.some((s) => s.size !== 'sm');
  if (hasCustomSize) {
    return kpiSlots
      .map((s) => (s.size === 'lg' ? '1.8fr' : s.size === 'md' ? '1.35fr' : '1fr'))
      .join(' ');
  }
  if (kpiLayout === 'hero-first' && kpiSlots.length >= 2) {
    return `1.55fr repeat(${kpiSlots.length - 1}, 1fr)`;
  }
  return `repeat(${kpiSlots.length}, minmax(0, 1fr))`;
}

function resolveKpiPreviewColor(
  slot: TvKpiSlot,
  defaultAccent: string,
  primaryColor: string,
  secondaryColor: string
): string {
  if (slot.colorMode === 'primary') return primaryColor;
  if (slot.colorMode === 'secondary') return secondaryColor;
  if (slot.colorMode === 'amber') return '#F59E0B';
  if (slot.colorMode === 'neutral') return '#94A3B8';
  return defaultAccent;
}

function broadcastTvConfig(savedCfg: TvConfig) {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('entrego-tv-config');
      ch.postMessage({ type: 'tv_config', config: savedCfg, ts: Date.now() });
      ch.close();
    }
  } catch {
    // ignorar se o navegador não suportar BroadcastChannel
  }
  try {
    localStorage.setItem(
      'entrego_tv_cfg_ping',
      JSON.stringify({ ts: Date.now(), config: savedCfg })
    );
  } catch {
    // ignorar em modo privado restrito
  }
}

function isLightColor(hex: string): boolean {
  const clean = (hex || '').replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.68;
}

function buildPatternStyle(
  pattern: TvBgPattern,
  primaryColor: string,
  secondaryColor: string,
  isLight: boolean
): React.CSSProperties {
  if (pattern === 'gradient') {
    return {
      backgroundImage: `radial-gradient(ellipse 80% 55% at 50% 0%, ${hexToRgba(
        primaryColor,
        isLight ? 0.14 : 0.22
      )} 0%, transparent 72%)`,
    };
  }
  if (pattern === 'silk') {
    return {
      backgroundImage: `radial-gradient(ellipse 90% 50% at 30% 68%, ${hexToRgba(
        primaryColor,
        isLight ? 0.18 : 0.28
      )} 0%, transparent 62%), radial-gradient(ellipse 85% 48% at 74% 38%, ${hexToRgba(
        secondaryColor,
        isLight ? 0.15 : 0.24
      )} 0%, transparent 60%)`,
    };
  }
  if (pattern === 'aurora') {
    return {
      backgroundImage: `radial-gradient(circle at 22% 24%, ${hexToRgba(
        primaryColor,
        isLight ? 0.18 : 0.3
      )} 0%, transparent 56%), radial-gradient(circle at 80% 78%, ${hexToRgba(
        secondaryColor,
        isLight ? 0.16 : 0.26
      )} 0%, transparent 56%)`,
    };
  }
  if (pattern === 'constellation') {
    return {
      backgroundImage: `radial-gradient(${hexToRgba(
        primaryColor,
        isLight ? 0.25 : 0.34
      )} 1.5px, transparent 1.5px), radial-gradient(circle at 50% 45%, ${hexToRgba(
        secondaryColor,
        isLight ? 0.08 : 0.14
      )} 0%, transparent 68%)`,
      backgroundSize: '26px 26px, 100% 100%',
    };
  }
  if (pattern === 'mesh-pulse') {
    return {
      backgroundImage: `linear-gradient(128deg, ${hexToRgba(
        primaryColor,
        isLight ? 0.16 : 0.26
      )} 0%, transparent 45%, ${hexToRgba(
        secondaryColor,
        isLight ? 0.14 : 0.24
      )} 100%)`,
    };
  }
  if (pattern === 'beams') {
    return {
      backgroundImage: `linear-gradient(112deg, transparent 12%, ${hexToRgba(
        primaryColor,
        isLight ? 0.15 : 0.22
      )} 28%, transparent 42%, ${hexToRgba(
        secondaryColor,
        isLight ? 0.14 : 0.2
      )} 60%, transparent 76%)`,
    };
  }
  if (pattern === 'grid-flow') {
    const stroke = hexToRgba(primaryColor, isLight ? 0.2 : 0.28);
    return {
      backgroundImage: `radial-gradient(ellipse 80% 40% at 50% 35%, ${hexToRgba(
        primaryColor,
        isLight ? 0.18 : 0.28
      )} 0%, transparent 65%), linear-gradient(${stroke} 1px, transparent 1px), linear-gradient(90deg, ${stroke} 1px, transparent 1px)`,
      backgroundSize: '100% 100%, 22px 22px, 22px 22px',
    };
  }
  const stroke = isLight ? 'rgba(9,9,11,0.1)' : 'rgba(255,255,255,0.08)';
  if (pattern === 'grid') {
    return {
      backgroundImage: `linear-gradient(${stroke} 1px, transparent 1px), linear-gradient(90deg, ${stroke} 1px, transparent 1px)`,
      backgroundSize: '20px 20px',
    };
  }
  if (pattern === 'dots') {
    return {
      backgroundImage: `radial-gradient(${stroke} 1.2px, transparent 1.2px)`,
      backgroundSize: '14px 14px',
    };
  }
  return {};
}

function BgThumbnail({
  pattern,
  primaryColor,
  secondaryColor,
  theme,
  animated,
}: {
  pattern: TvBgPattern;
  primaryColor: string;
  secondaryColor: string;
  theme: TvThemeMeta;
  animated: boolean;
}) {
  return (
    <div
      className="relative h-12 w-full overflow-hidden rounded-lg border"
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
        ...(animated ? {} : buildPatternStyle(pattern, primaryColor, secondaryColor, theme.isLight)),
      }}
    >
      {pattern === 'silk' && (
        <svg viewBox="0 0 160 56" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id="th-silk-1" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={primaryColor} stopOpacity="0.85" />
              <stop offset="100%" stopColor={secondaryColor} stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="th-silk-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={primaryColor} stopOpacity="0.34" />
              <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 32 C 38 14, 72 44, 114 22 C 134 12, 148 22, 160 18 L 160 56 L 0 56 Z" fill="url(#th-silk-fill)" />
          <path d="M0 32 C 38 14, 72 44, 114 22 C 134 12, 148 22, 160 18" fill="none" stroke="url(#th-silk-1)" strokeWidth="1.6" />
          <path d="M0 40 C 44 26, 84 48, 126 30 C 142 23, 152 30, 160 28" fill="none" stroke={secondaryColor} strokeOpacity="0.72" strokeWidth="1.2" />
          <path d="M0 24 C 34 36, 78 14, 120 34 C 138 42, 150 34, 160 36" fill="none" stroke={primaryColor} strokeOpacity="0.65" strokeWidth="1.2" />
        </svg>
      )}

      {pattern === 'aurora' && (
        <div
          className="h-full w-full"
          style={{
            backgroundImage: `radial-gradient(circle at 26% 30%, ${hexToRgba(
              primaryColor,
              theme.isLight ? 0.34 : 0.56
            )} 0%, transparent 56%), radial-gradient(circle at 76% 74%, ${hexToRgba(
              secondaryColor,
              theme.isLight ? 0.3 : 0.5
            )} 0%, transparent 58%), radial-gradient(circle at 68% 24%, ${hexToRgba(
              primaryColor,
              theme.isLight ? 0.2 : 0.32
            )} 0%, transparent 50%)`,
          }}
        />
      )}

      {pattern === 'beams' && (
        <svg viewBox="0 0 160 56" preserveAspectRatio="none" className="h-full w-full">
          <path d="M-10 48 C 40 42, 76 18, 170 4" fill="none" stroke={theme.isLight ? '#0F172A' : '#FFFFFF'} strokeOpacity="0.14" strokeWidth="1" />
          <path d="M-10 14 C 48 22, 92 34, 170 52" fill="none" stroke={theme.isLight ? '#0F172A' : '#FFFFFF'} strokeOpacity="0.14" strokeWidth="1" />
          <path d="M18 62 C 58 34, 96 14, 148 -6" fill="none" stroke={theme.isLight ? '#0F172A' : '#FFFFFF'} strokeOpacity="0.12" strokeWidth="1" />
          <path d="M26 39 C 56 31, 82 18, 118 11" fill="none" stroke={primaryColor} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M44 22 C 74 28, 102 36, 134 44" fill="none" stroke={secondaryColor} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M54 38 C 76 24, 96 14, 122 4" fill="none" stroke={primaryColor} strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )}

      {pattern === 'constellation' && (
        <svg viewBox="0 0 160 56" preserveAspectRatio="none" className="h-full w-full">
          <g stroke={primaryColor} strokeOpacity="0.42" strokeWidth="0.9">
            <line x1="22" y1="36" x2="56" y2="16" />
            <line x1="56" y1="16" x2="94" y2="30" />
            <line x1="22" y1="36" x2="66" y2="44" />
            <line x1="66" y1="44" x2="94" y2="30" />
            <line x1="94" y1="30" x2="132" y2="14" />
            <line x1="94" y1="30" x2="138" y2="42" />
            <line x1="132" y1="14" x2="138" y2="42" />
          </g>
          <circle cx="22" cy="36" r="2.6" fill={primaryColor} />
          <circle cx="56" cy="16" r="2.8" fill={secondaryColor} />
          <circle cx="66" cy="44" r="2.2" fill={primaryColor} />
          <circle cx="94" cy="30" r="3" fill={primaryColor} />
          <circle cx="132" cy="14" r="2.4" fill={secondaryColor} />
          <circle cx="138" cy="42" r="2.2" fill={primaryColor} />
        </svg>
      )}

      {pattern === 'grid-flow' && (
        <svg viewBox="0 0 160 56" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <radialGradient id="th-hor-g" cx="50%" cy="36%" r="55%">
              <stop offset="0%" stopColor={primaryColor} stopOpacity="0.52" />
              <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="160" height="56" fill="url(#th-hor-g)" />
          <line x1="0" y1="22" x2="160" y2="22" stroke={secondaryColor} strokeOpacity="0.65" strokeWidth="1" />
          <g stroke={primaryColor} strokeOpacity="0.5" strokeWidth="0.9">
            <line x1="80" y1="22" x2="4" y2="56" />
            <line x1="80" y1="22" x2="36" y2="56" />
            <line x1="80" y1="22" x2="64" y2="56" />
            <line x1="80" y1="22" x2="96" y2="56" />
            <line x1="80" y1="22" x2="124" y2="56" />
            <line x1="80" y1="22" x2="156" y2="56" />
            <line x1="0" y1="29" x2="160" y2="29" strokeOpacity="0.35" />
            <line x1="0" y1="38" x2="160" y2="38" strokeOpacity="0.48" />
            <line x1="0" y1="49" x2="160" y2="49" strokeOpacity="0.62" />
          </g>
        </svg>
      )}

      {pattern === 'mesh-pulse' && (
        <svg viewBox="0 0 160 56" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id="th-sp-1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={primaryColor} stopOpacity="0.6" />
              <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
            </linearGradient>
            <linearGradient id="th-sp-2" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.55" />
              <stop offset="100%" stopColor={secondaryColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="10,-4 96,56 32,56" fill="url(#th-sp-1)" />
          <polygon points="150,-4 128,56 64,56" fill="url(#th-sp-2)" />
        </svg>
      )}

      {animated && (
        <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[8.5px] font-medium text-white">
          <Play className="h-2 w-2 fill-current" />
          ANIMADO
        </span>
      )}
    </div>
  );
}

function previewBorderColor(
  borderStyle: TvBorderStyle,
  theme: TvThemeMeta,
  primaryColor: string
): string {
  if (borderStyle === 'subtle') {
    return theme.isLight ? 'rgba(9,9,11,0.06)' : 'rgba(255,255,255,0.045)';
  }
  if (borderStyle === 'strong') {
    return theme.isLight ? 'rgba(9,9,11,0.22)' : 'rgba(255,255,255,0.2)';
  }
  if (borderStyle === 'accent') {
    return hexToRgba(primaryColor, 0.42);
  }
  return theme.border;
}

function previewCardRadiusPx(cardRadius: TvCardRadius): number {
  if (cardRadius === 'sharp') return 5;
  if (cardRadius === 'pill') return 18;
  return 11;
}

/** Miniatura esquemática 16:9 colorida com as cores reais do usuário */
function PresetWireframe({
  layout,
  theme,
  primaryColor,
}: {
  layout: TvLayoutPreset['layout'];
  theme: TvThemeMeta;
  primaryColor: string;
}) {
  const slots = layout.slide1Slots;
  const totalCols = slots.reduce((s, item) => s + item.colSpan, 0);
  const twoRows = totalCols > 12 || slots.some((s) => s.rowSpan === 2);

  const kpiStrip = layout.kpiPosition !== 'hidden' && layout.kpis.length > 0 && (
    <div
      className="grid gap-[2px]"
      style={{
        gridTemplateColumns:
          layout.kpiLayout === 'hero-first' && layout.kpis.length >= 2
            ? `1.6fr repeat(${layout.kpis.length - 1}, 1fr)`
            : `repeat(${layout.kpis.length}, 1fr)`,
      }}
    >
      {layout.kpis.map((k, idx) => (
        <div
          key={k}
          className={cn('rounded-[2px]', layout.kpiLayout === 'strip' ? 'h-1.5' : 'h-2.5')}
          style={{
            backgroundColor:
              idx === 0 && layout.kpiLayout === 'hero-first'
                ? primaryColor
                : theme.isLight
                  ? 'rgba(9,9,11,0.14)'
                  : 'rgba(255,255,255,0.14)',
          }}
        />
      ))}
    </div>
  );

  return (
    <div
      className="flex aspect-video w-full flex-col gap-1 rounded-lg border p-1.5"
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
      }}
    >
      {layout.kpiPosition === 'top' && kpiStrip}
      <div
        className={cn(
          'grid min-h-0 flex-1 grid-cols-12 grid-flow-dense gap-[3px]',
          twoRows ? 'grid-rows-2' : 'grid-rows-1'
        )}
      >
        {slots.map((s) => (
          <div
            key={s.id}
            className={cn(
              'rounded-[3px] border',
              SPAN_CLASS[s.colSpan],
              twoRows ? ROW_SPAN_CLASS[s.rowSpan] : 'row-span-1'
            )}
            style={{
              backgroundColor: theme.isLight ? theme.surface : hexToRgba(primaryColor, 0.14),
              borderColor: theme.isLight ? 'rgba(9,9,11,0.12)' : hexToRgba(primaryColor, 0.38),
            }}
          />
        ))}
      </div>
      {layout.kpiPosition === 'bottom' && kpiStrip}
    </div>
  );
}

export function TvBuilder({
  initialConfig,
  onSaved,
  onPreviewChange,
}: {
  initialConfig: TvConfig;
  onSaved: (cfg: TvConfig, silent?: boolean) => void;
  onPreviewChange?: (cfg: TvConfig) => void;
}) {
  const [cfg, setCfg] = useState<TvConfig>(initialConfig);
  const [autoApply, setAutoApply] = useState<boolean>(true);
  const [activeSlide, setActiveSlide] = useState<1 | 2>(1);
  const [selectedId, setSelectedId] = useState<TvPanelId | null>(
    initialConfig.slide1Slots[0]?.id ?? null
  );
  const [selectedKpiId, setSelectedKpiId] = useState<TvKpiId | null>(null);
  const [draggedId, setDraggedId] = useState<TvPanelId | null>(null);
  const [dragOverId, setDragOverId] = useState<TvPanelId | null>(null);
  const [draggedKpiId, setDraggedKpiId] = useState<TvKpiId | null>(null);
  const [dragOverKpiId, setDragOverKpiId] = useState<TvKpiId | null>(null);
  const [catFilter, setCatFilter] = useState<'all' | 'ao-vivo' | 'sla' | 'pipeline' | 'tendencia'>('all');
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Proteção contra sobrescrita por eventos Realtime e corridas de auto-envio
  const lastServerJsonRef = useRef<string>(JSON.stringify(initialConfig));
  const cfgRef = useRef<TvConfig>(cfg);
  const saveSeqRef = useRef<number>(0);
  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    cfgRef.current = cfg;
  }, [cfg]);

  const currentCfgJson = useMemo(() => JSON.stringify(cfg), [cfg]);
  const isDirty = currentCfgJson !== lastServerJsonRef.current;
  const isDirtyRef = useRef<boolean>(false);
  useEffect(() => {
    isDirtyRef.current = isDirty;
  }, [isDirty]);

  useEffect(() => {
    const incomingJson = JSON.stringify(initialConfig);
    if (incomingJson === lastServerJsonRef.current || incomingJson === JSON.stringify(cfgRef.current)) {
      return;
    }
    if (!isDirtyRef.current) {
      lastServerJsonRef.current = incomingJson;
      setCfg(initialConfig);
    }
  }, [initialConfig]);

  // Atualiza o fundo do Painel Admin em tempo real enquanto o usuário testa opções
  useEffect(() => {
    onPreviewChange?.(cfg);
  }, [cfg, onPreviewChange]);

  const kpiMetaMap = useMemo(
    () => Object.fromEntries(TV_KPI_CATALOG.map((k) => [k.id, k])),
    []
  );
  const panelMetaMap = useMemo(
    () => Object.fromEntries(TV_PANEL_CATALOG.map((p) => [p.id, p])),
    []
  );
  const activeTheme = useMemo(
    () => TV_THEME_CATALOG.find((t) => t.id === cfg.themePreset) || TV_THEME_CATALOG[0],
    [cfg.themePreset]
  );
  const activeBgMeta = useMemo(
    () => TV_BG_PATTERNS.find((p) => p.id === cfg.bgPattern) || TV_BG_PATTERNS[0],
    [cfg.bgPattern]
  );

  const currentSlots = activeSlide === 1 ? cfg.slide1Slots : cfg.slide2Slots;
  const selectedSlot = selectedKpiId
    ? null
    : currentSlots.find((s) => s.id === selectedId) || currentSlots[0] || null;
  const selectedIndex = selectedSlot
    ? currentSlots.findIndex((s) => s.id === selectedSlot.id)
    : -1;
  const kpiSlots = useMemo(
    () =>
      cfg.kpiSlots && cfg.kpiSlots.length === cfg.kpis.length
        ? cfg.kpiSlots
        : cfg.kpis.map((id) => cfg.kpiSlots?.find((s) => s.id === id) || defaultKpiSlot(id)),
    [cfg.kpiSlots, cfg.kpis]
  );
  const selectedKpiSlot = selectedKpiId
    ? kpiSlots.find((k) => k.id === selectedKpiId) || null
    : null;
  const selectedKpiIndex = selectedKpiSlot
    ? kpiSlots.findIndex((k) => k.id === selectedKpiSlot.id)
    : -1;

  const handleSave = useCallback(
    async (configToSave?: TvConfig, opts?: { silent?: boolean }) => {
      if (autoTimerRef.current) {
        clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      const seq = ++saveSeqRef.current;
      const targetCfg = configToSave ?? cfgRef.current;
      setSaving(true);
      setSaveError(null);
      try {
        const clean = syncMirrorPanels(targetCfg);
        const res = await fetch('/api/tv-config', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ config: clean }),
        });
        const json = await res.json().catch(() => ({}));
        if (seq !== saveSeqRef.current) return;

        if (res.ok && json.config) {
          const savedCfg = json.config as TvConfig;
          const savedJson = JSON.stringify(savedCfg);
          lastServerJsonRef.current = savedJson;
          const activeEl =
            typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null;
          const editingText = activeEl?.dataset?.tvTextInput === 'true';
          // Só sincroniza o state local se o usuário não fez edição mais recente e não está digitando título/subtítulo
          if (!editingText && JSON.stringify(syncMirrorPanels(cfgRef.current)) === JSON.stringify(clean)) {
            setCfg(savedCfg);
          }
          broadcastTvConfig(savedCfg);
          onSaved(savedCfg, opts?.silent === true);
          setSavedFlag(true);
          setTimeout(() => {
            if (seq === saveSeqRef.current) setSavedFlag(false);
          }, 2500);
        } else {
          setSaveError(json.error || `Falha ao salvar configuração (HTTP ${res.status})`);
        }
      } catch (err) {
        if (seq === saveSeqRef.current) {
          setSaveError(err instanceof Error ? err.message : 'Erro de rede ao salvar layout');
        }
      } finally {
        if (seq === saveSeqRef.current) {
          setSaving(false);
        }
      }
    },
    [onSaved]
  );

  // Envio automático com debounce de 450ms (cores, fundo e layout vão na hora para a TV sem F5!)
  useEffect(() => {
    if (!autoApply || !isDirty) return;
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    autoTimerRef.current = setTimeout(() => {
      autoTimerRef.current = null;
      handleSave(cfgRef.current, { silent: true });
    }, 450);
    return () => {
      if (autoTimerRef.current) {
        clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    };
  }, [autoApply, currentCfgJson, handleSave, isDirty]);

  const updateSlideSlots = (slide: 1 | 2, updater: (prev: TvPanelSlot[]) => TvPanelSlot[]) => {
    setSaveError(null);
    setCfg((prev) => {
      const key = slide === 1 ? 'slide1Slots' : 'slide2Slots';
      const next = updater(prev[key]);
      const nextMode =
        slide === 2
          ? next.length === 0
            ? 'single'
            : 'carousel'
          : prev.mode;
      return syncMirrorPanels({ ...prev, mode: nextMode, [key]: next });
    });
  };

  const updateSlotProps = (id: TvPanelId, patch: Partial<TvPanelSlot>) => {
    updateSlideSlots(activeSlide, (slots) =>
      slots.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  };

  const cap = getTvCapacity(cfg.fontScale);

  const addPanelToSlide = (slide: 1 | 2, id: TvPanelId) => {
    const meta = panelMetaMap[id];
    updateSlideSlots(slide, (slots) => {
      if (slots.some((s) => s.id === id) || slots.length >= cap.maxPanels) return slots;
      const next: TvPanelSlot[] = [
        ...slots,
        {
          id,
          colSpan: meta?.recommendedSpan ?? 6,
          rowSpan: 1,
          variant: 'default',
          accent: 'brand',
        },
      ];
      return autoBalanceSlideSlots(next, cap.maxRows);
    });
    setActiveSlide(slide);
    setSelectedId(id);
    setSelectedKpiId(null);
  };

  const removePanel = (slide: 1 | 2, id: TvPanelId) => {
    updateSlideSlots(slide, (slots) => {
      if (slide === 1 && slots.length <= 1) return slots;
      const next = slots.filter((s) => s.id !== id);
      return autoBalanceSlideSlots(next, cap.maxRows);
    });
    if (selectedId === id) setSelectedId(null);
  };

  const clearSlide2 = () => {
    setSaveError(null);
    setCfg((prev) =>
      syncMirrorPanels({
        ...prev,
        mode: 'single',
        slide2Slots: [],
        slide2Panels: [],
      })
    );
    setActiveSlide(1);
    setSelectedId(cfg.slide1Slots[0]?.id ?? null);
  };

  const moveSlot = (slide: 1 | 2, idx: number, dir: -1 | 1) => {
    updateSlideSlots(slide, (slots) => {
      const target = idx + dir;
      if (target < 0 || target >= slots.length) return slots;
      const copy = [...slots];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const reorderByDrop = (fromId: TvPanelId, toId: TvPanelId) => {
    if (fromId === toId) return;
    updateSlideSlots(activeSlide, (slots) => {
      const fromIdx = slots.findIndex((s) => s.id === fromId);
      const toIdx = slots.findIndex((s) => s.id === toId);
      if (fromIdx < 0 || toIdx < 0) return slots;
      const copy = [...slots];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const moveSlotToOtherSlide = (fromSlide: 1 | 2, id: TvPanelId) => {
    const toSlide = fromSlide === 1 ? 2 : 1;
    setSaveError(null);
    setCfg((prev) => {
      const pCap = getTvCapacity(prev.fontScale);
      const fromKey = fromSlide === 1 ? 'slide1Slots' : 'slide2Slots';
      const toKey = toSlide === 1 ? 'slide1Slots' : 'slide2Slots';
      if (fromSlide === 1 && prev.slide1Slots.length <= 1) return prev;
      if (prev[toKey].some((s) => s.id === id) || prev[toKey].length >= pCap.maxPanels) return prev;
      const item = prev[fromKey].find((s) => s.id === id);
      if (!item) return prev;
      const nextFrom = autoBalanceSlideSlots(
        prev[fromKey].filter((s) => s.id !== id),
        pCap.maxRows
      );
      const nextTo = autoBalanceSlideSlots([...prev[toKey], item], pCap.maxRows);
      const nextSlide2 = toSlide === 2 ? nextTo : nextFrom;
      return syncMirrorPanels({
        ...prev,
        mode: nextSlide2.length > 0 ? 'carousel' : 'single',
        [fromKey]: nextFrom,
        [toKey]: nextTo,
      });
    });
  };

  const handleFontScaleChange = (fontScale: TvFontScale) => {
    setSaveError(null);
    setCfg((prev) => {
      const nextCap = getTvCapacity(fontScale);
      const curKpis = prev.kpiSlots?.length ? prev.kpiSlots : prev.kpis.map(defaultKpiSlot);
      const nextKpiSlots = curKpis.slice(0, nextCap.maxKpis);
      const fitSlide = (slots: TvPanelSlot[]) => {
        const trimmed = slots.slice(0, nextCap.maxPanels);
        if (!trimmed.length) return [];
        const u = computeSlideGridUsage(trimmed, nextCap.maxRows);
        if (u.overflows || (nextCap.maxRows === 1 && u.hasRowSpan2)) {
          return autoBalanceSlideSlots(trimmed, nextCap.maxRows);
        }
        return trimmed;
      };
      const nextS1 = fitSlide(prev.slide1Slots);
      const nextS2 = fitSlide(prev.slide2Slots);
      return syncMirrorPanels({
        ...prev,
        fontScale,
        kpiSlots: nextKpiSlots,
        kpis: nextKpiSlots.map((k) => k.id),
        slide1Slots: nextS1,
        slide2Slots: nextS2,
      });
    });
  };

  const toggleKpi = (id: TvKpiId) => {
    setSaveError(null);
    setCfg((prev) => {
      const pCap = getTvCapacity(prev.fontScale);
      const current = prev.kpiSlots?.length ? prev.kpiSlots : prev.kpis.map(defaultKpiSlot);
      const exists = current.some((k) => k.id === id);
      if (!exists && current.length >= pCap.maxKpis) return prev;
      const nextSlots = exists
        ? current.filter((k) => k.id !== id)
        : [...current, defaultKpiSlot(id)].slice(0, pCap.maxKpis);
      return syncMirrorPanels({
        ...prev,
        kpiSlots: nextSlots,
        kpis: nextSlots.map((k) => k.id),
      });
    });
    if (selectedKpiId === id) setSelectedKpiId(null);
  };

  const moveKpi = (idx: number, dir: -1 | 1) => {
    setSaveError(null);
    setCfg((prev) => {
      const current = prev.kpiSlots?.length ? [...prev.kpiSlots] : prev.kpis.map(defaultKpiSlot);
      const target = idx + dir;
      if (target < 0 || target >= current.length) return prev;
      [current[idx], current[target]] = [current[target], current[idx]];
      return syncMirrorPanels({
        ...prev,
        kpiSlots: current,
        kpis: current.map((k) => k.id),
      });
    });
  };

  const reorderKpiByDrop = (fromId: TvKpiId, toId: TvKpiId) => {
    if (fromId === toId) return;
    setSaveError(null);
    setCfg((prev) => {
      const current = prev.kpiSlots?.length ? [...prev.kpiSlots] : prev.kpis.map(defaultKpiSlot);
      const fromIdx = current.findIndex((k) => k.id === fromId);
      const toIdx = current.findIndex((k) => k.id === toId);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const [moved] = current.splice(fromIdx, 1);
      current.splice(toIdx, 0, moved);
      return syncMirrorPanels({
        ...prev,
        kpiSlots: current,
        kpis: current.map((k) => k.id),
      });
    });
  };

  const updateKpiSlotProps = (id: TvKpiId, patch: Partial<TvKpiSlot>) => {
    setSaveError(null);
    setCfg((prev) => {
      const current = prev.kpiSlots?.length ? prev.kpiSlots : prev.kpis.map(defaultKpiSlot);
      const nextSlots = current.map((k) => (k.id === id ? { ...k, ...patch } : k));
      return syncMirrorPanels({
        ...prev,
        kpiSlots: nextSlots,
        kpis: nextSlots.map((k) => k.id),
      });
    });
  };

  const selectThemeBase = (theme: TvThemeMeta) => {
    setSaveError(null);
    setCfg((prev) => {
      const nextPrimary =
        theme.isLight && isLightColor(prev.primaryColor)
          ? theme.defaultPrimary
          : prev.primaryColor;
      const nextSecondary =
        theme.isLight && isLightColor(prev.secondaryColor)
          ? theme.defaultSecondary
          : prev.secondaryColor;
      return {
        ...prev,
        themePreset: theme.id,
        primaryColor: nextPrimary,
        secondaryColor: nextSecondary,
      };
    });
  };

  const handleDiscard = () => {
    setSaveError(null);
    const serverCfg = JSON.parse(lastServerJsonRef.current) as TvConfig;
    setCfg(serverCfg);
    setActiveSlide(1);
    setSelectedId(serverCfg.slide1Slots[0]?.id ?? null);
  };

  const handleReset = () => {
    setCfg(DEFAULT_TV_CONFIG);
    setActiveSlide(1);
    setSelectedId(DEFAULT_TV_CONFIG.slide1Slots[0]?.id ?? null);
    handleSave(DEFAULT_TV_CONFIG);
  };

  const gridUsage = computeSlideGridUsage(currentSlots, cap.maxRows);
  const needsTwoRows = gridUsage.rows > 1 || gridUsage.hasRowSpan2;

  const availablePanels = TV_PANEL_CATALOG.filter((p) => {
    if (currentSlots.some((s) => s.id === p.id)) return false;
    if (catFilter !== 'all' && p.category !== catFilter) return false;
    return true;
  });

  const canvasBorder = previewBorderColor(cfg.borderStyle, activeTheme, cfg.primaryColor);
  const canvasRadius = previewCardRadiusPx(cfg.cardRadius);

  return (
    <div className="min-w-0 space-y-6 pb-20">
      {/* CABEÇALHO */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-tight text-white">
              Configurar Modo TV
            </h2>
            {saving ? (
              <span className="rounded border border-[#0A66FF]/35 bg-[#0A66FF]/15 px-2 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                ENVIANDO PARA TV…
              </span>
            ) : !isDirty ? (
              <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                SINCRONIZADO COM A TV
              </span>
            ) : (
              <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                ALTERAÇÕES PENDENTES
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">
            Personalize cores, fundos animados, cantos, bordas e disposição dos cards — tudo aplica ao vivo na TV sem precisar de F5.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-2 text-xs text-zinc-300 transition hover:border-white/[0.16]"
            title="Quando ativado, toda mudança de cor, fundo ou layout é enviada automaticamente para a TV em menos de 1 segundo"
          >
            <input
              type="checkbox"
              checked={autoApply}
              onChange={(e) => setAutoApply(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#0A66FF]"
            />
            <span>Envio automático</span>
          </label>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-2 text-xs font-medium text-zinc-300 hover:border-white/[0.16] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restaurar padrão
          </button>

          <a
            href="/tv"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-2 text-xs font-medium text-zinc-200 hover:border-white/[0.16]"
          >
            <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
            Abrir TV
          </a>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave()}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg bg-[#0A66FF] px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50',
              isDirty && !autoApply && 'ring-2 ring-[#0A66FF]/40'
            )}
          >
            {savedFlag ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? 'Aplicando…' : savedFlag ? 'Aplicado na TV!' : 'Aplicar na TV Agora'}
          </button>
        </div>
      </div>

      {/* ERRO EXPLÍCITO DE SALVAMENTO */}
      {saveError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{saveError}</span>
          </span>
          <button
            type="button"
            onClick={() => setSaveError(null)}
            className="rounded p-1 hover:bg-red-500/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* CARD ÚNICO UNIFICADO: CORES, FUNDO ANIMADO & PERSONALIZAÇÃO */}
      <SpotlightCard className="p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-4">
          <div className="flex items-center gap-2.5">
            <Palette className="h-4 w-4 text-zinc-300" />
            <div>
              <h3 className="text-sm font-semibold text-white">
                Cores, Fundo Animado &amp; Personalização
              </h3>
              <p className="text-xs text-zinc-500">
                Tudo em um único lugar: tema base, cores livres, fundos estáticos ou animados, bordas, cantos e cabeçalho da TV.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-400">
            <span
              className="h-3 w-3 rounded-full border border-white/20"
              style={{ backgroundColor: activeTheme.bg }}
              title="Base"
            />
            <span
              className="h-3 w-3 rounded-full border border-white/20"
              style={{ backgroundColor: cfg.primaryColor }}
              title="Cor Principal"
            />
            <span
              className="h-3 w-3 rounded-full border border-white/20"
              style={{ backgroundColor: cfg.secondaryColor }}
              title="Cor Secundária"
            />
            <span className="text-zinc-300">
              {activeTheme.name} · {activeBgMeta.label}
            </span>
          </div>
        </div>

        <div className="space-y-6">
          {/* 1. TEMA BASE (8 SUPERFÍCIES) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                1. Tema Base (8 fundos e superfícies)
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setCfg((p) => ({
                      ...p,
                      primaryColor: p.secondaryColor,
                      secondaryColor: p.primaryColor,
                    }))
                  }
                  className="text-[11px] text-zinc-400 underline decoration-white/20 underline-offset-4 hover:text-white"
                >
                  Inverter cores
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCfg((p) => ({
                      ...p,
                      primaryColor: activeTheme.defaultPrimary,
                      secondaryColor: activeTheme.defaultSecondary,
                    }))
                  }
                  className="text-[11px] text-zinc-400 underline decoration-white/20 underline-offset-4 hover:text-white"
                >
                  Usar cores do tema
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {TV_THEME_CATALOG.map((t) => {
                const active = cfg.themePreset === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => selectThemeBase(t)}
                    className={cn(
                      'flex min-w-0 flex-col gap-2 rounded-xl border p-3 text-left transition',
                      active
                        ? 'border-[#0A66FF] bg-[#0A66FF]/[0.08] ring-1 ring-[#0A66FF]/40'
                        : 'border-white/[0.08] bg-[#0D0D11] hover:border-white/[0.18]'
                    )}
                    title={t.description}
                  >
                    <div
                      className="flex h-7 w-full items-center justify-between rounded-md border px-2"
                      style={{ backgroundColor: t.bg, borderColor: t.border }}
                    >
                      <span
                        className="h-2.5 w-8 rounded-sm"
                        style={{ backgroundColor: t.surface }}
                      />
                      <div className="flex items-center gap-1">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: t.defaultPrimary }}
                        />
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: t.defaultSecondary }}
                        />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-white">{t.name}</div>
                      <div className="truncate text-[10px] text-zinc-500">
                        {t.isLight ? 'Claro' : 'Escuro'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. COR PRINCIPAL & COR SECUNDÁRIA (LIVRES COM PICKER + SWATCHES) */}
          <div className="grid grid-cols-1 gap-4 border-t border-white/[0.07] pt-5 lg:grid-cols-2">
            {/* Cor Principal */}
            <div className="min-w-0 space-y-2.5 rounded-xl border border-white/[0.07] bg-[#0C0C10] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">2. Cor Principal</div>
                  <div className="text-[11px] text-zinc-500">
                    Destaques, gráficos de enviados, líder, fundos e linha dos cards
                  </div>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.12] bg-[#141418] px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-white/25">
                  <input
                    type="color"
                    value={cfg.primaryColor}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, primaryColor: e.target.value.toUpperCase() }))
                    }
                    className="h-4 w-5 cursor-pointer border-0 bg-transparent p-0"
                    aria-label="Selecionar cor principal personalizada"
                  />
                  <span className="font-mono text-[11px]">{cfg.primaryColor}</span>
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {TV_PRIMARY_SWATCHES.map((sw) => {
                  const selected = cfg.primaryColor.toUpperCase() === sw.hex.toUpperCase();
                  return (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => setCfg((p) => ({ ...p, primaryColor: sw.hex }))}
                      title={`${sw.name} (${sw.hex})`}
                      className={cn(
                        'flex h-7 w-7 items-center justify-center rounded-full border transition',
                        selected
                          ? 'scale-110 border-white ring-2 ring-white/30'
                          : 'border-white/20 hover:scale-105'
                      )}
                      style={{ backgroundColor: sw.hex }}
                    >
                      {selected && (
                        <Check
                          className={cn(
                            'h-3.5 w-3.5',
                            isLightColor(sw.hex) ? 'text-black' : 'text-white'
                          )}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cor Secundária */}
            <div className="min-w-0 space-y-2.5 rounded-xl border border-white/[0.07] bg-[#0C0C10] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">Cor Secundária</div>
                  <div className="text-[11px] text-zinc-500">
                    Liberados, taxas de conversão, velocidade D+0 e segunda cor dos fundos
                  </div>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.12] bg-[#141418] px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-white/25">
                  <input
                    type="color"
                    value={cfg.secondaryColor}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, secondaryColor: e.target.value.toUpperCase() }))
                    }
                    className="h-4 w-5 cursor-pointer border-0 bg-transparent p-0"
                    aria-label="Selecionar cor secundária personalizada"
                  />
                  <span className="font-mono text-[11px]">{cfg.secondaryColor}</span>
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {TV_SECONDARY_SWATCHES.map((sw) => {
                  const selected = cfg.secondaryColor.toUpperCase() === sw.hex.toUpperCase();
                  return (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => setCfg((p) => ({ ...p, secondaryColor: sw.hex }))}
                      title={`${sw.name} (${sw.hex})`}
                      className={cn(
                        'flex h-7 w-7 items-center justify-center rounded-full border transition',
                        selected
                          ? 'scale-110 border-white ring-2 ring-white/30'
                          : 'border-white/20 hover:scale-105'
                      )}
                      style={{ backgroundColor: sw.hex }}
                    >
                      {selected && (
                        <Check
                          className={cn(
                            'h-3.5 w-3.5',
                            isLightColor(sw.hex) ? 'text-black' : 'text-white'
                          )}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. FUNDO ESTÁTICO OU ANIMADO (TV E PAINEL ADMIN) */}
          <div className="space-y-4 border-t border-white/[0.07] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  3. Fundo da Tela (4 Estáticos + 6 Animados Premium — TV e Painel Admin)
                </div>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  Componentes animados em Canvas 2D e SVG vetorial contínuo — sem reinício a cada atualização e compatíveis com Smart TVs.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {TV_BG_PATTERNS.map((bg) => {
                const active = cfg.bgPattern === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => setCfg((p) => ({ ...p, bgPattern: bg.id }))}
                    title={bg.description}
                    className={cn(
                      'flex min-w-0 flex-col gap-2 rounded-xl border p-2.5 text-left transition',
                      active
                        ? 'border-[#0A66FF] bg-[#0A66FF]/[0.08] ring-1 ring-[#0A66FF]/40'
                        : 'border-white/[0.08] bg-[#0D0D11] hover:border-white/[0.18]'
                    )}
                  >
                    <BgThumbnail
                      pattern={bg.id}
                      primaryColor={cfg.primaryColor}
                      secondaryColor={cfg.secondaryColor}
                      theme={activeTheme}
                      animated={bg.animated}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-white">{bg.label}</div>
                      <div className="truncate text-[10px] text-zinc-500">{bg.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="min-w-0 space-y-2">
                <div className="text-xs font-medium text-zinc-300">
                  Intensidade do Fundo
                </div>
                <SegmentedControl
                  layoutId="tv-bg-intensity"
                  value={cfg.bgIntensity}
                  onChange={(bgIntensity: TvBgIntensity) => setCfg((p) => ({ ...p, bgIntensity }))}
                  options={[
                    { value: 'subtle', label: 'Discreto' },
                    { value: 'balanced', label: 'Equilibrado' },
                    { value: 'vivid', label: 'Marcante' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="text-xs font-medium text-zinc-300">
                  Velocidade da Animação
                </div>
                <SegmentedControl
                  layoutId="tv-bg-motion"
                  value={cfg.bgMotion}
                  onChange={(bgMotion: TvBgMotion) => setCfg((p) => ({ ...p, bgMotion }))}
                  options={[
                    { value: 'slow', label: 'Suave' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'fast', label: 'Dinâmica' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="text-xs font-medium text-zinc-300">
                  Logo EntreGO no Fundo
                </div>
                <SegmentedControl
                  layoutId="tv-ambient"
                  value={cfg.ambientIntensity}
                  onChange={(ambientIntensity) => setCfg((p) => ({ ...p, ambientIntensity }))}
                  options={[
                    { value: 'highlight', label: 'Destaque' },
                    { value: 'subtle', label: 'Sutil' },
                    { value: 'off', label: 'Oculta' },
                  ]}
                />
              </div>
            </div>
          </div>

          {/* 4. ACABAMENTO DOS CARDS, TIPOGRAFIA & IDENTIDADE DA TV */}
          <div className="space-y-5 border-t border-white/[0.07] pt-5">
            <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              4. Acabamento dos Cards, Tipografia &amp; Identidade da TV
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              <div className="min-w-0 space-y-2">
                <div className="text-xs text-zinc-400">Superfície dos Cards</div>
                <SegmentedControl
                  layoutId="tv-surface"
                  value={cfg.surfaceStyle}
                  onChange={(surfaceStyle) => setCfg((p) => ({ ...p, surfaceStyle }))}
                  options={[
                    { value: 'bezel', label: 'Moldura' },
                    { value: 'glass', label: 'Translúcido' },
                    { value: 'flat', label: 'Plano' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="text-xs text-zinc-400">Cantos dos Cards</div>
                <SegmentedControl
                  layoutId="tv-card-radius"
                  value={cfg.cardRadius}
                  onChange={(cardRadius: TvCardRadius) => setCfg((p) => ({ ...p, cardRadius }))}
                  options={[
                    { value: 'sharp', label: 'Reto' },
                    { value: 'rounded', label: 'Padrão' },
                    { value: 'pill', label: 'Suave' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="text-xs text-zinc-400">Bordas dos Cards</div>
                <SegmentedControl
                  layoutId="tv-border-style"
                  value={cfg.borderStyle}
                  onChange={(borderStyle: TvBorderStyle) => setCfg((p) => ({ ...p, borderStyle }))}
                  options={[
                    { value: 'subtle', label: 'Sutil' },
                    { value: 'normal', label: 'Padrão' },
                    { value: 'strong', label: 'Forte' },
                    { value: 'accent', label: 'Cor' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="text-xs text-zinc-400">Formato dos KPIs</div>
                <SegmentedControl
                  layoutId="tv-kpi-layout"
                  value={cfg.kpiLayout}
                  onChange={(kpiLayout) => setCfg((p) => ({ ...p, kpiLayout }))}
                  options={[
                    { value: 'bento', label: 'Bento' },
                    { value: 'strip', label: 'Faixa' },
                    { value: 'hero-first', label: '1º Hero' },
                    { value: 'minimal', label: 'Limpo' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="text-xs text-zinc-400">Posição dos KPIs</div>
                <SegmentedControl
                  layoutId="tv-kpi-pos"
                  value={cfg.kpiPosition}
                  onChange={(kpiPosition) => setCfg((p) => ({ ...p, kpiPosition }))}
                  options={[
                    { value: 'top', label: 'Topo' },
                    { value: 'bottom', label: 'Rodapé' },
                    { value: 'hidden', label: 'Oculto' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                  <span>Tamanho da Fonte na TV</span>
                  <span className="font-mono text-[10px] text-zinc-500">{cap.label}</span>
                </div>
                <SegmentedControl
                  layoutId="tv-font-scale"
                  value={cfg.fontScale}
                  onChange={handleFontScaleChange}
                  options={[
                    { value: 'normal', label: 'Padrão' },
                    { value: 'large', label: 'Grande' },
                    { value: 'xlarge', label: 'Extra' },
                    { value: 'tv40', label: 'TV ≤40″' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="text-xs text-zinc-400">Cabeçalho da TV</div>
                <SegmentedControl
                  layoutId="tv-header-style"
                  value={cfg.headerStyle}
                  onChange={(headerStyle) => setCfg((p) => ({ ...p, headerStyle }))}
                  options={[
                    { value: 'editorial', label: 'Completo' },
                    { value: 'compact', label: 'Compacto' },
                    { value: 'minimal', label: 'Mínimo' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="text-xs text-zinc-400">Espaçamento / Densidade</div>
                <SegmentedControl
                  layoutId="tv-density"
                  value={cfg.density}
                  onChange={(density) => setCfg((p) => ({ ...p, density }))}
                  options={[
                    { value: 'compact', label: 'Compacta' },
                    { value: 'balanced', label: 'Normal' },
                    { value: 'spacious', label: 'Ampla' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="text-xs text-zinc-400">Rotação de Slides</div>
                <div className="flex flex-wrap gap-2">
                  <SegmentedControl
                    layoutId="tv-mode"
                    value={cfg.mode}
                    onChange={(mode) => {
                      if (mode === 'single') {
                        setCfg((p) => ({ ...p, mode: 'single' }));
                      } else {
                        setCfg((p) => {
                          if (p.slide2Slots.length > 0) {
                            return syncMirrorPanels({ ...p, mode: 'carousel' });
                          }
                          const used = new Set(p.slide1Slots.map((s) => s.id));
                          const preferred: TvPanelSlot[] = [];
                          const defaults: TvPanelSlot[] = [
                            { id: 'panel_evolucao_7d', colSpan: 8, rowSpan: 1, variant: 'default', accent: 'brand' },
                            { id: 'panel_leadtime', colSpan: 4, rowSpan: 1, variant: 'default', accent: 'brand' },
                          ];
                          for (const d of defaults) {
                            if (!used.has(d.id)) preferred.push(d);
                          }
                          if (preferred.length < 2) {
                            for (const m of TV_PANEL_CATALOG) {
                              if (!used.has(m.id) && !preferred.some((s) => s.id === m.id)) {
                                preferred.push({
                                  id: m.id,
                                  colSpan: preferred.length === 0 ? 6 : 6,
                                  rowSpan: 1,
                                  variant: 'default',
                                  accent: 'brand',
                                });
                              }
                              if (preferred.length >= 2) break;
                            }
                          }
                          if (preferred.length === 2 && preferred[0].colSpan + preferred[1].colSpan !== 12) {
                            preferred[0].colSpan = 6;
                            preferred[1].colSpan = 6;
                          }
                          const nextSlide2 = preferred.length > 0 ? preferred : defaults;
                          return syncMirrorPanels({
                            ...p,
                            mode: 'carousel',
                            slide2Slots: nextSlide2,
                          });
                        });
                        setActiveSlide(2);
                      }
                    }}
                    options={[
                      { value: 'single', label: 'Tela Única' },
                      { value: 'carousel', label: '2 Slides' },
                    ]}
                  />
                  {cfg.mode === 'carousel' && cfg.slide2Slots.length > 0 && (
                    <SegmentedControl
                      layoutId="tv-interval"
                      value={String(cfg.carouselIntervalSec) as '15' | '25' | '40' | '60'}
                      onChange={(v) =>
                        setCfg((p) => ({
                          ...p,
                          carouselIntervalSec: Number(v) as 15 | 25 | 40 | 60,
                        }))
                      }
                      options={[
                        { value: '15', label: '15s' },
                        { value: '25', label: '25s' },
                        { value: '40', label: '40s' },
                        { value: '60', label: '60s' },
                      ]}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Título & Subtítulo editáveis da TV */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="min-w-0 space-y-1.5">
                <span className="text-xs text-zinc-400">Título exibido no topo da TV</span>
                <input
                  type="text"
                  data-tv-text-input="true"
                  maxLength={48}
                  value={cfg.tvTitle}
                  onChange={(e) => setCfg((p) => ({ ...p, tvTitle: e.target.value }))}
                  placeholder="Controle de Liberação"
                  className="w-full rounded-lg border border-white/[0.08] bg-[#0B0B0F] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-[#0A66FF] focus:outline-none"
                />
              </label>
              <label className="min-w-0 space-y-1.5">
                <span className="text-xs text-zinc-400">Subtítulo / Unidade</span>
                <input
                  type="text"
                  data-tv-text-input="true"
                  maxLength={64}
                  value={cfg.tvSubtitle}
                  onChange={(e) => setCfg((p) => ({ ...p, tvSubtitle: e.target.value }))}
                  placeholder="Operação Marketing · Entrego Itaim"
                  className="w-full rounded-lg border border-white/[0.08] bg-[#0B0B0F] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-[#0A66FF] focus:outline-none"
                />
              </label>
            </div>

            {/* Opções extras de tela */}
            <div className="flex flex-wrap gap-x-5 gap-y-2.5 pt-1 text-xs text-zinc-300">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={cfg.cardTopAccent}
                  onChange={(e) => setCfg((p) => ({ ...p, cardTopAccent: e.target.checked }))}
                  className="h-3.5 w-3.5 accent-[#0A66FF]"
                />
                <span>Linha colorida no topo dos cards</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={cfg.showClockSeconds}
                  onChange={(e) => setCfg((p) => ({ ...p, showClockSeconds: e.target.checked }))}
                  className="h-3.5 w-3.5 accent-[#0A66FF]"
                />
                <span>Mostrar segundos no relógio</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={cfg.celebrationVisual}
                  onChange={(e) => setCfg((p) => ({ ...p, celebrationVisual: e.target.checked }))}
                  className="h-3.5 w-3.5 accent-[#0A66FF]"
                />
                <span>Aviso ao liberar</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={cfg.celebrationSound}
                  onChange={(e) => setCfg((p) => ({ ...p, celebrationSound: e.target.checked }))}
                  className="h-3.5 w-3.5 accent-[#0A66FF]"
                />
                <span>Som sutil</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={cfg.showBottomTicker}
                  onChange={(e) => setCfg((p) => ({ ...p, showBottomTicker: e.target.checked }))}
                  className="h-3.5 w-3.5 accent-[#0A66FF]"
                />
                <span>Barra resumo no rodapé</span>
              </label>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* 6 PADRÕES DE LAYOUT (MUDAM APENAS A GRADE, PRESERVAM SUAS CORES E FUNDO) */}
      <div className="min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            <LayoutTemplate className="h-3.5 w-3.5 text-zinc-400" />
            Padrões de Layout ({TV_PRESETS.length})
          </span>
          <span className="text-[11px] text-zinc-500">
            Altera apenas a disposição dos cards — suas cores e fundo escolhidos são mantidos
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {TV_PRESETS.map((preset) => {
            const isRoom40 = preset.id === 'tv-40-sala';
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSaveError(null);
                  setCfg((prev) => {
                    const prevCap = getTvCapacity(prev.fontScale);
                    const needsNormalScale =
                      !preset.layout.fontScale &&
                      (preset.layout.slide1Slots.length > prevCap.maxPanels ||
                        preset.layout.slide2Slots.length > prevCap.maxPanels ||
                        preset.layout.kpis.length > prevCap.maxKpis ||
                        computeSlideGridUsage(preset.layout.slide1Slots, prevCap.maxRows).overflows);
                    const nextFontScale = preset.layout.fontScale ?? (needsNormalScale ? 'normal' : prev.fontScale);
                    return syncMirrorPanels({
                      ...prev,
                      ...preset.layout,
                      fontScale: nextFontScale,
                      kpiSlots:
                        preset.layout.kpiSlots ?? preset.layout.kpis.map((id) => defaultKpiSlot(id)),
                    });
                  });
                  setActiveSlide(1);
                  setSelectedKpiId(null);
                  setSelectedId(preset.layout.slide1Slots[0]?.id ?? null);
                }}
                className={cn(
                  'spotlight-card group flex min-w-0 flex-col gap-2 rounded-xl p-2.5 text-left transition hover:border-white/[0.2]',
                  isRoom40 && 'border-[#0A66FF]/45 bg-[#0A66FF]/[0.06]'
                )}
                title={preset.description}
              >
                <PresetWireframe
                  layout={preset.layout}
                  theme={activeTheme}
                  primaryColor={cfg.primaryColor}
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-white">{preset.name}</div>
                  <div className="truncate font-mono text-[10px] text-zinc-400">{preset.tag}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* CANVAS INTERATIVO 16:9 (DRAG & DROP + REDIMENSIONAMENTO 12 COLUNAS) */}
      <SpotlightCard bezel className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-zinc-400" />
              <h3 className="text-sm font-semibold text-white">Grade Interativa (12 Colunas)</h3>
            </div>
            <SegmentedControl
              layoutId="studio-slide-switch"
              value={String(activeSlide) as '1' | '2'}
              onChange={(v) => {
                const s = Number(v) as 1 | 2;
                setActiveSlide(s);
                const nextSlots = s === 1 ? cfg.slide1Slots : cfg.slide2Slots;
                setSelectedId(nextSlots[0]?.id ?? null);
              }}
              options={[
                { value: '1', label: `Slide 01 (${cfg.slide1Slots.length})` },
                {
                  value: '2',
                  label:
                    cfg.mode === 'single' || cfg.slide2Slots.length === 0
                      ? 'Slide 02 (Desativado)'
                      : `Slide 02 (${cfg.slide2Slots.length})`,
                },
              ]}
            />
            {activeSlide === 2 && cfg.slide2Slots.length > 0 && (
              <button
                type="button"
                onClick={clearSlide2}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/25 bg-red-500/10 px-2.5 py-1.5 text-[11px] font-medium text-red-300 transition hover:bg-red-500/20"
              >
                <Trash2 className="h-3 w-3" />
                Remover Slide 02 (Tela Única)
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-400">
            <span className="rounded border border-white/[0.08] bg-[#09090B] px-2 py-1 text-zinc-300">
              {currentSlots.length}/{cap.maxPanels} cards · {gridUsage.totalCells}/{cap.maxCols} col · {gridUsage.rows} {gridUsage.rows === 1 ? 'linha' : 'linhas'}
            </span>
            {currentSlots.length > 0 && (
              <span
                className={cn(
                  'rounded border px-2 py-1 text-[10px] font-semibold',
                  gridUsage.overflows
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                )}
              >
                {gridUsage.overflows ? 'Excede a tela' : 'Encaixe perfeito'}
              </span>
            )}
            {currentSlots.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  updateSlideSlots(activeSlide, (slots) => autoBalanceSlideSlots(slots, cap.maxRows))
                }
                className={cn(
                  'rounded border px-2.5 py-1 text-[10px] font-semibold transition',
                  gridUsage.overflows
                    ? 'border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                    : 'border-white/[0.1] bg-white/[0.04] text-zinc-200 hover:border-white/25 hover:bg-white/[0.08]'
                )}
                title="Distribui automaticamente as colunas de todos os cards deste slide para caber 100% na TV"
              >
                Auto-ajustar grade
              </button>
            )}
          </div>
        </div>

        {/* Mockup 16:9 fiel à TV */}
        <div className="overflow-x-auto pb-1">
          <div
            className="min-w-[600px] rounded-2xl border p-4 shadow-inner transition-colors"
            style={{
              backgroundColor: activeTheme.bg,
              borderColor: canvasBorder,
              ...buildPatternStyle(
                cfg.bgPattern,
                cfg.primaryColor,
                cfg.secondaryColor,
                activeTheme.isLight
              ),
            }}
          >
            {/* Mini Header */}
            <div
              className="mb-3 flex items-center justify-between border-b pb-2 font-mono text-[10px]"
              style={{
                borderColor: canvasBorder,
                color: activeTheme.muted,
              }}
            >
              <span className="flex min-w-0 items-center gap-2 truncate">
                <span className="font-sans font-semibold" style={{ color: activeTheme.text }}>
                  EntreGO
                </span>
                <span>·</span>
                <span className="truncate">{cfg.tvTitle || 'Controle de Liberação'}</span>
                <span>·</span>
                <span>{activeBgMeta.label}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: cfg.secondaryColor }}
                />
                AO VIVO · {cfg.showClockSeconds ? '12:00:00' : '12:00'}
              </span>
            </div>

            {/* KPI Strip Top Preview (Clicável + Drag & Drop para personalizar cada card!) */}
            {cfg.kpiPosition === 'top' && kpiSlots.length > 0 && (
              <div
                className="mb-3 grid gap-1.5"
                style={{ gridTemplateColumns: kpiGridColumns(kpiSlots, cfg.kpiLayout) }}
              >
                {kpiSlots.map((ks, idx) => {
                  const meta = kpiMetaMap[ks.id];
                  const isSel = selectedKpiId === ks.id;
                  const isDragOver = dragOverKpiId === ks.id && draggedKpiId !== ks.id;
                  const kCol = resolveKpiPreviewColor(
                    ks,
                    meta?.accent || cfg.primaryColor,
                    cfg.primaryColor,
                    cfg.secondaryColor
                  );
                  const isHighlight =
                    ks.style === 'highlight' || (idx === 0 && cfg.kpiLayout === 'hero-first');
                  const showTopBar = cfg.cardTopAccent && ks.accent !== 'none';
                  return (
                    <div
                      key={ks.id}
                      draggable
                      onDragStart={() => {
                        setDraggedKpiId(ks.id);
                        setSelectedKpiId(ks.id);
                        setSelectedId(null);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverKpiId !== ks.id) setDragOverKpiId(ks.id);
                      }}
                      onDragLeave={() => {
                        if (dragOverKpiId === ks.id) setDragOverKpiId(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedKpiId) reorderKpiByDrop(draggedKpiId, ks.id);
                        setDraggedKpiId(null);
                        setDragOverKpiId(null);
                      }}
                      onDragEnd={() => {
                        setDraggedKpiId(null);
                        setDragOverKpiId(null);
                      }}
                      onClick={() => {
                        setSelectedKpiId(ks.id);
                        setSelectedId(null);
                      }}
                      title="Clique para personalizar este card de KPI ou arraste para reordenar"
                      className={cn(
                        'relative cursor-grab overflow-hidden border px-2 text-center font-mono text-[10px] transition active:cursor-grabbing',
                        cfg.kpiLayout === 'strip' || ks.style === 'compact' ? 'py-1.5' : 'py-2.5'
                      )}
                      style={{
                        borderRadius: `${Math.max(4, canvasRadius - 2)}px`,
                        backgroundColor: isSel
                          ? hexToRgba(kCol, activeTheme.isLight ? 0.14 : 0.2)
                          : isHighlight
                            ? hexToRgba(kCol, activeTheme.isLight ? 0.09 : 0.13)
                            : activeTheme.surface,
                        borderColor: isDragOver
                          ? cfg.secondaryColor
                          : isSel
                            ? kCol
                            : isHighlight
                              ? hexToRgba(kCol, 0.55)
                              : canvasBorder,
                        color: activeTheme.text,
                      }}
                    >
                      {showTopBar && (
                        <div
                          className="absolute inset-x-0 top-0 h-[2px]"
                          style={{ backgroundColor: kCol }}
                        />
                      )}
                      <div className="flex items-center justify-center gap-1 truncate">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: kCol }}
                        />
                        <span className="truncate font-semibold">
                          {ks.customLabel || meta?.shortLabel || ks.id}
                        </span>
                      </div>
                      {ks.size !== 'sm' && (
                        <div className="mt-0.5 text-[8.5px] opacity-65">
                          {ks.size === 'lg' ? '1.8×' : '1.4×'}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* 12-Column Interactive Drag & Drop Grid */}
            {currentSlots.length === 0 ? (
              <div
                className="flex h-44 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-center text-xs"
                style={{ borderColor: canvasBorder, color: activeTheme.muted }}
              >
                <span>Slide 0{activeSlide} desativado (Modo Tela Única ativo).</span>
                <span className="text-[11px] opacity-75">
                  Adicione um módulo da biblioteca abaixo apenas se quiser reativar o carrossel de 2 slides.
                </span>
              </div>
            ) : (
              <div
                className={cn(
                  'grid grid-cols-12 grid-flow-dense gap-2.5',
                  needsTwoRows ? 'auto-rows-[116px]' : 'auto-rows-[190px]'
                )}
              >
                {currentSlots.map((slot, idx) => {
                  const meta = panelMetaMap[slot.id];
                  const isSelected = selectedSlot?.id === slot.id;
                  const isDragOver = dragOverId === slot.id && draggedId !== slot.id;
                  const showTopAccent = cfg.cardTopAccent && slot.accent !== 'none';
                  return (
                    <div
                      key={slot.id}
                      draggable
                      onDragStart={() => {
                        setDraggedId(slot.id);
                        setSelectedId(slot.id);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverId !== slot.id) setDragOverId(slot.id);
                      }}
                      onDragLeave={() => {
                        if (dragOverId === slot.id) setDragOverId(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedId) reorderByDrop(draggedId, slot.id);
                        setDraggedId(null);
                        setDragOverId(null);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverId(null);
                      }}
                      onClick={() => {
                        setSelectedKpiId(null);
                        setSelectedId(slot.id);
                      }}
                      style={{
                        borderRadius: `${canvasRadius}px`,
                        backgroundColor: isSelected
                          ? hexToRgba(cfg.primaryColor, activeTheme.isLight ? 0.1 : 0.14)
                          : activeTheme.surface,
                        borderColor: isDragOver
                          ? cfg.secondaryColor
                          : isSelected
                            ? cfg.primaryColor
                            : canvasBorder,
                      }}
                      className={cn(
                        'group relative flex min-w-0 cursor-grab flex-col justify-between overflow-hidden border p-3 transition active:cursor-grabbing',
                        SPAN_CLASS[slot.colSpan],
                        needsTwoRows ? ROW_SPAN_CLASS[slot.rowSpan] : 'row-span-1'
                      )}
                    >
                      {showTopAccent && (
                        <div
                          className="absolute inset-x-0 top-0 h-[2px]"
                          style={{ backgroundColor: cfg.primaryColor }}
                        />
                      )}

                      <div className="flex min-w-0 items-start justify-between gap-1.5">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <GripVertical
                            className="h-3.5 w-3.5 shrink-0 opacity-50 group-hover:opacity-100"
                            style={{ color: activeTheme.muted }}
                          />
                          <span
                            className="truncate text-xs font-semibold"
                            style={{ color: activeTheme.text }}
                          >
                            {meta?.label}
                          </span>
                        </div>
                        <span
                          className="shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px]"
                          style={{
                            backgroundColor: activeTheme.surfaceAlt,
                            color: activeTheme.muted,
                          }}
                        >
                          #{idx + 1}
                        </span>
                      </div>

                      <div
                        className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px]"
                        style={{ color: activeTheme.muted }}
                      >
                        <span className="truncate">
                          {slot.colSpan}/12 · {slot.rowSpan}×
                        </span>
                        <span
                          className="shrink-0 rounded border px-1.5 py-0.5 text-[9px] uppercase"
                          style={{
                            borderColor: canvasBorder,
                            color: activeTheme.text,
                          }}
                        >
                          {slot.variant}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* KPI Strip Bottom Preview (Clicável + Drag & Drop) */}
            {cfg.kpiPosition === 'bottom' && kpiSlots.length > 0 && (
              <div
                className="mt-3 grid gap-1.5"
                style={{ gridTemplateColumns: kpiGridColumns(kpiSlots, cfg.kpiLayout) }}
              >
                {kpiSlots.map((ks, idx) => {
                  const meta = kpiMetaMap[ks.id];
                  const isSel = selectedKpiId === ks.id;
                  const isDragOver = dragOverKpiId === ks.id && draggedKpiId !== ks.id;
                  const kCol = resolveKpiPreviewColor(
                    ks,
                    meta?.accent || cfg.primaryColor,
                    cfg.primaryColor,
                    cfg.secondaryColor
                  );
                  const isHighlight =
                    ks.style === 'highlight' || (idx === 0 && cfg.kpiLayout === 'hero-first');
                  const showTopBar = cfg.cardTopAccent && ks.accent !== 'none';
                  return (
                    <div
                      key={ks.id}
                      draggable
                      onDragStart={() => {
                        setDraggedKpiId(ks.id);
                        setSelectedKpiId(ks.id);
                        setSelectedId(null);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverKpiId !== ks.id) setDragOverKpiId(ks.id);
                      }}
                      onDragLeave={() => {
                        if (dragOverKpiId === ks.id) setDragOverKpiId(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedKpiId) reorderKpiByDrop(draggedKpiId, ks.id);
                        setDraggedKpiId(null);
                        setDragOverKpiId(null);
                      }}
                      onDragEnd={() => {
                        setDraggedKpiId(null);
                        setDragOverKpiId(null);
                      }}
                      onClick={() => {
                        setSelectedKpiId(ks.id);
                        setSelectedId(null);
                      }}
                      title="Clique para personalizar este card de KPI ou arraste para reordenar"
                      className={cn(
                        'relative cursor-grab overflow-hidden border px-2 text-center font-mono text-[10px] transition active:cursor-grabbing',
                        cfg.kpiLayout === 'strip' || ks.style === 'compact' ? 'py-1.5' : 'py-2.5'
                      )}
                      style={{
                        borderRadius: `${Math.max(4, canvasRadius - 2)}px`,
                        backgroundColor: isSel
                          ? hexToRgba(kCol, activeTheme.isLight ? 0.14 : 0.2)
                          : isHighlight
                            ? hexToRgba(kCol, activeTheme.isLight ? 0.09 : 0.13)
                            : activeTheme.surface,
                        borderColor: isDragOver
                          ? cfg.secondaryColor
                          : isSel
                            ? kCol
                            : isHighlight
                              ? hexToRgba(kCol, 0.55)
                              : canvasBorder,
                        color: activeTheme.text,
                      }}
                    >
                      {showTopBar && (
                        <div
                          className="absolute inset-x-0 top-0 h-[2px]"
                          style={{ backgroundColor: kCol }}
                        />
                      )}
                      <div className="flex items-center justify-center gap-1 truncate">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: kCol }}
                        />
                        <span className="truncate font-semibold">
                          {ks.customLabel || meta?.shortLabel || ks.id}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Mini Ticker */}
            {cfg.showBottomTicker && (
              <div
                className="mt-3 truncate border px-3 py-1 font-mono text-[10px]"
                style={{
                  borderRadius: `${Math.max(4, canvasRadius - 3)}px`,
                  backgroundColor: activeTheme.surface,
                  borderColor: canvasBorder,
                  color: activeTheme.muted,
                }}
              >
                Resumo no rodapé · Líder · Praça destaque · D+0% · SLA ativo
              </div>
            )}
          </div>
        </div>

        {/* INSPETOR DO KPI SUPERIOR SELECIONADO */}
        {selectedKpiSlot && (
          <div className="mt-4 min-w-0 rounded-xl border border-[#0A66FF]/35 bg-[#0C0C10] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3">
              <div className="flex min-w-0 items-center gap-2">
                <Sliders className="h-3.5 w-3.5 shrink-0 text-[#0A66FF]" />
                <span className="truncate text-xs font-semibold text-white">
                  Editando Card Superior (KPI): {kpiMetaMap[selectedKpiSlot.id]?.label}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-zinc-500">
                  (#{selectedKpiIndex + 1} de {kpiSlots.length})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={selectedKpiIndex <= 0}
                  onClick={() => moveKpi(selectedKpiIndex, -1)}
                  className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/[0.09] disabled:opacity-30"
                >
                  <ArrowLeft className="h-3 w-3" /> Antes
                </button>
                <button
                  type="button"
                  disabled={selectedKpiIndex < 0 || selectedKpiIndex >= kpiSlots.length - 1}
                  onClick={() => moveKpi(selectedKpiIndex, 1)}
                  className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/[0.09] disabled:opacity-30"
                >
                  Depois <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleKpi(selectedKpiSlot.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-red-500/20 bg-red-500/10 px-2 py-1 text-[11px] text-red-400 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3 w-3" /> Remover
                </button>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="min-w-0 space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Largura / Peso na Faixa
                </div>
                <SegmentedControl
                  layoutId="kpi-slot-size"
                  value={selectedKpiSlot.size}
                  onChange={(size: TvKpiSize) => updateKpiSlotProps(selectedKpiSlot.id, { size })}
                  options={[
                    { value: 'sm', label: '1× Normal' },
                    { value: 'md', label: '1.4× Médio' },
                    { value: 'lg', label: '1.8× Destaque' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Estilo do Card
                </div>
                <SegmentedControl
                  layoutId="kpi-slot-style"
                  value={selectedKpiSlot.style}
                  onChange={(style: TvKpiStyle) => updateKpiSlotProps(selectedKpiSlot.id, { style })}
                  options={[
                    { value: 'compact', label: 'Compacto' },
                    { value: 'default', label: 'Padrão' },
                    { value: 'highlight', label: 'Destaque' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Cor do Indicador
                </div>
                <SegmentedControl
                  layoutId="kpi-slot-color"
                  value={selectedKpiSlot.colorMode}
                  onChange={(colorMode: TvKpiColorMode) =>
                    updateKpiSlotProps(selectedKpiSlot.id, { colorMode })
                  }
                  options={[
                    { value: 'auto', label: 'Auto' },
                    { value: 'primary', label: '1ª' },
                    { value: 'secondary', label: '2ª' },
                    { value: 'amber', label: 'Âmbar' },
                    { value: 'neutral', label: 'Neutro' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Linha Superior no Card
                </div>
                <SegmentedControl
                  layoutId="kpi-slot-accent"
                  value={selectedKpiSlot.accent}
                  onChange={(accent: 'brand' | 'none') =>
                    updateKpiSlotProps(selectedKpiSlot.id, { accent })
                  }
                  options={[
                    { value: 'brand', label: 'Ativa' },
                    { value: 'none', label: 'Oculta' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Gráfico / Barra Auxiliar
                </div>
                <SegmentedControl
                  layoutId="kpi-slot-meta"
                  value={selectedKpiSlot.showMeta ? 'show' : 'hide'}
                  onChange={(v) =>
                    updateKpiSlotProps(selectedKpiSlot.id, { showMeta: v === 'show' })
                  }
                  options={[
                    { value: 'show', label: 'Mostrar' },
                    { value: 'hide', label: 'Ocultar' },
                  ]}
                />
              </div>

              <label className="min-w-0 space-y-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Título Personalizado (Opcional)
                </span>
                <input
                  type="text"
                  data-tv-text-input="true"
                  maxLength={28}
                  value={selectedKpiSlot.customLabel || ''}
                  onChange={(e) =>
                    updateKpiSlotProps(selectedKpiSlot.id, { customLabel: e.target.value })
                  }
                  placeholder={kpiMetaMap[selectedKpiSlot.id]?.shortLabel || 'Padrão'}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-[#0A66FF] focus:outline-none"
                />
              </label>
            </div>
          </div>
        )}

        {/* INSPETOR DO CARD SELECIONADO */}
        {selectedSlot && (
          <div className="mt-4 min-w-0 rounded-xl border border-white/[0.1] bg-[#0C0C10] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3">
              <div className="flex min-w-0 items-center gap-2">
                <Sliders className="h-3.5 w-3.5 shrink-0 text-[#0A66FF]" />
                <span className="truncate text-xs font-semibold text-white">
                  Editando: {panelMetaMap[selectedSlot.id]?.label}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-zinc-500">
                  (Slide 0{activeSlide} · #{selectedIndex + 1})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={selectedIndex <= 0}
                  onClick={() => moveSlot(activeSlide, selectedIndex, -1)}
                  className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/[0.09] disabled:opacity-30"
                >
                  <ArrowLeft className="h-3 w-3" /> Antes
                </button>
                <button
                  type="button"
                  disabled={selectedIndex < 0 || selectedIndex >= currentSlots.length - 1}
                  onClick={() => moveSlot(activeSlide, selectedIndex, 1)}
                  className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/[0.09] disabled:opacity-30"
                >
                  Depois <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSlotToOtherSlide(activeSlide, selectedSlot.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/[0.09]"
                >
                  <ArrowLeftRight className="h-3 w-3" /> Enviar p/ Slide 0{activeSlide === 1 ? 2 : 1}
                </button>
                <button
                  type="button"
                  disabled={activeSlide === 1 && currentSlots.length <= 1}
                  onClick={() => removePanel(activeSlide, selectedSlot.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-red-500/20 bg-red-500/10 px-2 py-1 text-[11px] text-red-400 hover:bg-red-500/20 disabled:opacity-30"
                >
                  <Trash2 className="h-3 w-3" /> Remover
                </button>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  <Columns3 className="h-3 w-3" /> Largura na Grade (12 col)
                </div>
                <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">
                  {TV_SPAN_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateSlotProps(selectedSlot.id, { colSpan: opt.value })}
                      className={cn(
                        'rounded-md border py-1.5 font-mono text-[11px] transition',
                        selectedSlot.colSpan === opt.value
                          ? 'border-[#0A66FF] bg-[#0A66FF] font-semibold text-white'
                          : 'border-white/[0.08] bg-[#121216] text-zinc-400 hover:text-white'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  <span>Altura do Card</span>
                  {cap.maxRows === 1 && (
                    <span className="normal-case text-amber-400">1 linha fixa na TV ≤40″</span>
                  )}
                </div>
                {cap.maxRows === 1 ? (
                  <div className="rounded-lg border border-white/[0.07] bg-[#121216] px-3 py-1.5 text-[11px] text-zinc-400">
                    1× Padrão (altura cheia para máxima legibilidade)
                  </div>
                ) : (
                  <SegmentedControl
                    layoutId="slot-rowspan"
                    value={String(selectedSlot.rowSpan) as '1' | '2'}
                    onChange={(v) =>
                      updateSlotProps(selectedSlot.id, { rowSpan: Number(v) as TvPanelRowSpan })
                    }
                    options={[
                      { value: '1', label: '1× Padrão' },
                      { value: '2', label: '2× Destaque' },
                    ]}
                  />
                )}
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Formato do Conteúdo
                </div>
                <SegmentedControl
                  layoutId="slot-variant"
                  value={selectedSlot.variant}
                  onChange={(variant: TvPanelVariant) =>
                    updateSlotProps(selectedSlot.id, { variant })
                  }
                  options={[
                    { value: 'compact', label: 'Compacto' },
                    { value: 'default', label: 'Padrão' },
                    { value: 'expanded', label: 'Expandido' },
                  ]}
                />
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  <span>Linha Superior no Card</span>
                  {!cfg.cardTopAccent && (
                    <span className="normal-case text-amber-400">Desativada globalmente</span>
                  )}
                </div>
                <SegmentedControl
                  layoutId="slot-accent"
                  value={selectedSlot.accent}
                  onChange={(accent: TvPanelAccent) =>
                    updateSlotProps(selectedSlot.id, { accent })
                  }
                  options={[
                    { value: 'brand', label: 'Ativa (Cor Principal)' },
                    { value: 'none', label: 'Oculta' },
                  ]}
                />
              </div>
            </div>
          </div>
        )}

        {/* BIBLIOTECA PARA ADICIONAR AO SLIDE ATUAL */}
        <div className="mt-5 min-w-0 border-t border-white/[0.07] pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              Biblioteca de Módulos · Adicionar ao Slide 0{activeSlide} ({currentSlots.length}/{cap.maxPanels})
            </span>
            <SegmentedControl
              layoutId="lib-cat"
              value={catFilter}
              onChange={setCatFilter}
              options={[
                { value: 'all', label: 'Todos' },
                { value: 'ao-vivo', label: 'Ao Vivo' },
                { value: 'sla', label: 'SLA' },
                { value: 'pipeline', label: 'Pipeline' },
                { value: 'tendencia', label: 'Tendência' },
              ]}
            />
          </div>

          {currentSlots.length >= cap.maxPanels ? (
            <p className="rounded-lg border border-amber-500/20 bg-amber-500/[0.06] px-3 py-2 text-xs text-amber-200/90">
              Limite de {cap.maxPanels} cards no Slide 0{activeSlide} ({cap.label}) atingido para manter tudo 100% visível sem corte. Remova um card, adicione no Slide 0{activeSlide === 1 ? 2 : 1} ou ajuste o tamanho da fonte.
            </p>
          ) : availablePanels.length === 0 ? (
            <p className="text-xs text-zinc-500">
              Todos os módulos desta categoria já estão neste slide.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {availablePanels.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => addPanelToSlide(activeSlide, m.id)}
                  className="flex min-w-0 items-start justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#0D0D11] p-3 text-left transition hover:border-[#0A66FF]/45 hover:bg-[#0A66FF]/[0.06]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                      <Plus className="h-3.5 w-3.5 shrink-0 text-[#0A66FF]" />
                      <span className="truncate">{m.label}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-zinc-500">{m.description}</p>
                  </div>
                  <span className="shrink-0 rounded border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                    {m.recommendedSpan}c
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </SpotlightCard>

      {/* FAIXA DE KPIs (9 OPÇÕES, ATÉ 6 ATIVOS — CLIQUE EM QUALQUER CARD ACIMA PARA PERSONALIZAR) */}
      <SpotlightCard className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">Indicadores da Faixa de KPIs (Cards de Cima)</h3>
            <p className="text-xs text-zinc-500">
              Escolha até {cap.maxKpis} indicadores ({cap.label}) entre os {TV_KPI_CATALOG.length} disponíveis e clique em qualquer KPI no preview acima (ou em Editar) para ajustar largura, estilo, cor e título.
            </p>
          </div>
          <span className="font-mono text-xs text-zinc-400">{cfg.kpis.length} / {cap.maxKpis} ativos</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TV_KPI_CATALOG.map((k) => {
            const idx = cfg.kpis.indexOf(k.id);
            const active = idx >= 0;
            const atKpiLimit = !active && cfg.kpis.length >= cap.maxKpis;
            return (
              <div
                key={k.id}
                className={cn(
                  'flex min-w-0 flex-col justify-between rounded-xl border p-3.5 transition',
                  active
                    ? 'border-[#0A66FF]/40 bg-[#0A66FF]/[0.06]'
                    : atKpiLimit
                      ? 'border-white/[0.05] bg-[#0B0B0E] opacity-55'
                      : 'border-white/[0.07] bg-[#0D0D10]'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: k.accent }}
                      />
                      <span className="truncate">{k.label}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-zinc-500">{k.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={atKpiLimit}
                    onClick={() => toggleKpi(k.id)}
                    title={atKpiLimit ? `Limite de ${cap.maxKpis} KPIs atingido para o tamanho de fonte atual` : undefined}
                    className={cn(
                      'shrink-0 rounded-md px-2 py-1 text-[11px] font-medium transition disabled:cursor-not-allowed disabled:opacity-40',
                      active
                        ? 'bg-[#0A66FF] text-white'
                        : 'border border-white/[0.1] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
                    )}
                  >
                    {active ? 'Ativo' : '+'}
                  </button>
                </div>

                {active && (
                  <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2 text-[11px] text-zinc-400">
                    <span className="font-mono">
                      #{idx + 1}
                      {idx === 0 && cfg.kpiLayout === 'hero-first' ? ' · HERO' : ''}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedKpiId(k.id);
                          setSelectedId(null);
                        }}
                        className="rounded border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-zinc-200 hover:border-[#0A66FF]/60 hover:text-white"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveKpi(idx, -1)}
                        className="rounded p-1 hover:bg-white/[0.08] disabled:opacity-30"
                        title="Mover para esquerda"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === cfg.kpis.length - 1}
                        onClick={() => moveKpi(idx, 1)}
                        className="rounded p-1 hover:bg-white/[0.08] disabled:opacity-30"
                        title="Mover para direita"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </SpotlightCard>

      {/* BARRA FLUTUANTE QUANDO ENVIO AUTOMÁTICO ESTIVER DESLIGADO E HOUVER ALTERAÇÕES */}
      {!autoApply && isDirty && (
        <div className="fixed bottom-5 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 items-center justify-between gap-3 rounded-xl border border-[#0A66FF]/40 bg-[#111116]/95 px-4 py-3 shadow-2xl backdrop-blur-md">
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-white">
              Alterações pendentes no layout da TV
            </div>
            <div className="truncate text-[11px] text-zinc-400">
              Clique para aplicar instantaneamente em todas as TVs abertas
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleDiscard}
              className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.08] hover:text-white"
            >
              Descartar
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A66FF] px-3.5 py-1.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Salvando…' : 'Aplicar na TV'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
