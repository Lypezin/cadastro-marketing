'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  Columns3,
  ExternalLink,
  GripVertical,
  LayoutGrid,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { cn } from '@/lib/cn';
import {
  DEFAULT_TV_CONFIG,
  TV_KPI_CATALOG,
  TV_PANEL_CATALOG,
  TV_PRESETS,
  TV_SPAN_OPTIONS,
  type TvConfig,
  type TvKpiId,
  type TvPanelAccent,
  type TvPanelId,
  type TvPanelRowSpan,
  type TvPanelSlot,
  type TvPanelSpan,
  type TvPanelVariant,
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

const ACCENT_LINE: Record<TvPanelAccent, string> = {
  none: 'bg-transparent',
  brand: 'bg-[#0A66FF]',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-400',
};

function syncMirrorPanels(cfg: TvConfig): TvConfig {
  return {
    ...cfg,
    slide1Panels: cfg.slide1Slots.map((s) => s.id),
    slide2Panels: cfg.slide2Slots.map((s) => s.id),
  };
}

/** Miniatura esquemática 16:9 para visualizar a geometria de cada preset antes de clicar */
function PresetWireframe({ config }: { config: TvConfig }) {
  const slots = config.slide1Slots;
  const totalCols = slots.reduce((s, item) => s + item.colSpan, 0);
  const twoRows = totalCols > 12 || slots.some((s) => s.rowSpan === 2);

  const kpiStrip = config.kpiPosition !== 'hidden' && config.kpis.length > 0 && (
    <div
      className="grid gap-[2px]"
      style={{
        gridTemplateColumns:
          config.kpiLayout === 'hero-first' && config.kpis.length >= 2
            ? `1.6fr repeat(${config.kpis.length - 1}, 1fr)`
            : `repeat(${config.kpis.length}, 1fr)`,
      }}
    >
      {config.kpis.map((k, idx) => (
        <div
          key={k}
          className={cn(
            'rounded-[2px]',
            config.kpiLayout === 'strip' ? 'h-1.5' : 'h-2.5',
            idx === 0 && config.kpiLayout === 'hero-first'
              ? 'bg-[#0A66FF]/55'
              : 'bg-white/[0.14]'
          )}
        />
      ))}
    </div>
  );

  return (
    <div className="flex aspect-video w-full flex-col gap-1 rounded-lg border border-white/[0.08] bg-[#08080A] p-1.5">
      {config.kpiPosition === 'top' && kpiStrip}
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
              'rounded-[3px] border border-white/[0.1] bg-[#0A66FF]/[0.14]',
              SPAN_CLASS[s.colSpan],
              twoRows ? ROW_SPAN_CLASS[s.rowSpan] : 'row-span-1'
            )}
          />
        ))}
      </div>
      {config.kpiPosition === 'bottom' && kpiStrip}
    </div>
  );
}

export function TvBuilder({
  initialConfig,
  onSaved,
}: {
  initialConfig: TvConfig;
  onSaved: (cfg: TvConfig) => void;
}) {
  const [cfg, setCfg] = useState<TvConfig>(initialConfig);
  const [activeSlide, setActiveSlide] = useState<1 | 2>(1);
  const [selectedId, setSelectedId] = useState<TvPanelId | null>(
    initialConfig.slide1Slots[0]?.id ?? null
  );
  const [draggedId, setDraggedId] = useState<TvPanelId | null>(null);
  const [dragOverId, setDragOverId] = useState<TvPanelId | null>(null);
  const [catFilter, setCatFilter] = useState<'all' | 'ao-vivo' | 'sla' | 'pipeline' | 'tendencia'>('all');
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setCfg(initialConfig);
  }, [initialConfig]);

  const isDirty = useMemo(
    () => JSON.stringify(cfg) !== JSON.stringify(initialConfig),
    [cfg, initialConfig]
  );

  const kpiMetaMap = useMemo(
    () => Object.fromEntries(TV_KPI_CATALOG.map((k) => [k.id, k])),
    []
  );
  const panelMetaMap = useMemo(
    () => Object.fromEntries(TV_PANEL_CATALOG.map((p) => [p.id, p])),
    []
  );

  const currentSlots = activeSlide === 1 ? cfg.slide1Slots : cfg.slide2Slots;
  const selectedSlot =
    currentSlots.find((s) => s.id === selectedId) || currentSlots[0] || null;
  const selectedIndex = selectedSlot
    ? currentSlots.findIndex((s) => s.id === selectedSlot.id)
    : -1;

  const updateSlideSlots = (slide: 1 | 2, updater: (prev: TvPanelSlot[]) => TvPanelSlot[]) => {
    setCfg((prev) => {
      const key = slide === 1 ? 'slide1Slots' : 'slide2Slots';
      const next = updater(prev[key]);
      return syncMirrorPanels({ ...prev, [key]: next });
    });
  };

  const updateSlotProps = (id: TvPanelId, patch: Partial<TvPanelSlot>) => {
    updateSlideSlots(activeSlide, (slots) =>
      slots.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  };

  const addPanelToSlide = (slide: 1 | 2, id: TvPanelId) => {
    const meta = panelMetaMap[id];
    updateSlideSlots(slide, (slots) => {
      if (slots.some((s) => s.id === id) || slots.length >= 6) return slots;
      return [
        ...slots,
        {
          id,
          colSpan: meta?.recommendedSpan ?? 6,
          rowSpan: 1,
          variant: 'default',
          accent: 'none',
        },
      ];
    });
    setActiveSlide(slide);
    setSelectedId(id);
  };

  const removePanel = (slide: 1 | 2, id: TvPanelId) => {
    updateSlideSlots(slide, (slots) => {
      if (slide === 1 && slots.length <= 1) return slots;
      return slots.filter((s) => s.id !== id);
    });
    if (selectedId === id) setSelectedId(null);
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
    setCfg((prev) => {
      const fromKey = fromSlide === 1 ? 'slide1Slots' : 'slide2Slots';
      const toKey = toSlide === 1 ? 'slide1Slots' : 'slide2Slots';
      if (fromSlide === 1 && prev.slide1Slots.length <= 1) return prev;
      if (prev[toKey].some((s) => s.id === id) || prev[toKey].length >= 6) return prev;
      const item = prev[fromKey].find((s) => s.id === id);
      if (!item) return prev;
      return syncMirrorPanels({
        ...prev,
        [fromKey]: prev[fromKey].filter((s) => s.id !== id),
        [toKey]: [...prev[toKey], item],
      });
    });
  };

  const toggleKpi = (id: TvKpiId) => {
    setCfg((prev) => {
      const exists = prev.kpis.includes(id);
      return {
        ...prev,
        kpis: exists ? prev.kpis.filter((k) => k !== id) : [...prev.kpis, id].slice(0, 6),
      };
    });
  };

  const moveKpi = (idx: number, dir: -1 | 1) => {
    setCfg((prev) => {
      const next = [...prev.kpis];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, kpis: next };
    });
  };

  const handleSave = async (configToSave: TvConfig = cfg) => {
    setSaving(true);
    try {
      const clean = syncMirrorPanels(configToSave);
      const res = await fetch('/api/tv-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: clean }),
      });
      if (res.ok) {
        const json = await res.json();
        onSaved(json.config);
        setSavedFlag(true);
        setTimeout(() => setSavedFlag(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setCfg(DEFAULT_TV_CONFIG);
    setSelectedId(DEFAULT_TV_CONFIG.slide1Slots[0]?.id ?? null);
    handleSave(DEFAULT_TV_CONFIG);
  };

  const totalCols = currentSlots.reduce((s, item) => s + item.colSpan, 0);
  const needsTwoRows = totalCols > 12 || currentSlots.some((s) => s.rowSpan === 2);

  const availablePanels = TV_PANEL_CATALOG.filter((p) => {
    if (currentSlots.some((s) => s.id === p.id)) return false;
    if (catFilter !== 'all' && p.category !== catFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* CABEÇALHO DO ESTÚDIO */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-tight text-white">
              Estúdio Visual do Modo TV
            </h2>
            {isDirty && (
              <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                ALTERAÇÕES NÃO SALVAS
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">
            Arraste os cards na prévia 16:9, redimensione em 12 colunas, ajuste formato/altura ou aplique um padrão pronto — a TV sincroniza ao vivo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
              'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50',
              isDirty
                ? 'bg-[#0A66FF] ring-2 ring-[#0A66FF]/35 hover:brightness-110'
                : 'bg-[#0A66FF] hover:brightness-110'
            )}
          >
            {savedFlag ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? 'Aplicando…' : savedFlag ? 'Aplicado na TV!' : 'Aplicar na TV Agora'}
          </button>
        </div>
      </div>

      {/* GALERIA DE 7 PADRÕES PRONTOS COM MINIATURA ESQUEMÁTICA */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            <Sparkles className="h-3.5 w-3.5 text-[#0A66FF]" />
            Padrões Prontos de Layout ({TV_PRESETS.length})
          </span>
          <span className="text-[11px] text-zinc-500">
            Clique em qualquer padrão para carregar no estúdio e personalize livremente
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {TV_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setCfg(preset.config);
                setActiveSlide(1);
                setSelectedId(preset.config.slide1Slots[0]?.id ?? null);
              }}
              className="spotlight-card group flex flex-col gap-2 rounded-xl p-2.5 text-left transition hover:border-[#0A66FF]/45"
            >
              <PresetWireframe config={preset.config} />
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-xs font-semibold text-white">
                    {preset.name}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[#60A5FA]">{preset.tag}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* CANVAS INTERATIVO 16:9 (DRAG & DROP + REDIMENSIONAMENTO 12 COLUNAS) */}
      <SpotlightCard bezel className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <LayoutGrid className="h-4 w-4 text-[#0A66FF]" />
              <h3 className="text-sm font-semibold text-white">
                Canvas Interativo 12-Colunas
              </h3>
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
                    cfg.mode === 'single'
                      ? 'Slide 02 (Off)'
                      : `Slide 02 (${cfg.slide2Slots.length})`,
                },
              ]}
            />
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-400">
            <span className="rounded border border-white/[0.08] bg-[#09090B] px-2 py-1">
              {totalCols} col · {needsTwoRows ? '2 linhas' : '1 linha'}
            </span>
            <span className="hidden text-zinc-500 sm:inline">
              Arraste os cards para mudar a posição · clique para editar tamanho/formato
            </span>
          </div>
        </div>

        {/* Mockup 16:9 fiel à TV */}
        <div className="rounded-2xl border border-white/[0.09] bg-[#08080A] p-4 shadow-inner">
          {/* Mini Header */}
          <div className="mb-3 flex items-center justify-between border-b border-white/[0.06] pb-2 font-mono text-[10px] text-zinc-500">
            <span className="flex items-center gap-2">
              <span className="font-sans font-semibold text-white">EntreGO</span>
              <span>·</span>
              <span>Cabeçalho: {cfg.headerStyle}</span>
              <span>·</span>
              <span>Superfície: {cfg.surfaceStyle}</span>
            </span>
            <span>LIVE STREAM · 00:00</span>
          </div>

          {/* KPI Strip Top Preview */}
          {cfg.kpiPosition === 'top' && cfg.kpis.length > 0 && (
            <div
              className="mb-3 grid gap-1.5"
              style={{
                gridTemplateColumns:
                  cfg.kpiLayout === 'hero-first' && cfg.kpis.length >= 2
                    ? `1.55fr repeat(${cfg.kpis.length - 1}, 1fr)`
                    : `repeat(${cfg.kpis.length}, minmax(0, 1fr))`,
              }}
            >
              {cfg.kpis.map((k, idx) => (
                <div
                  key={k}
                  className={cn(
                    'rounded-lg border px-2.5 text-center font-mono text-[10px] text-zinc-300',
                    cfg.kpiLayout === 'strip' ? 'py-1.5' : 'py-2.5',
                    idx === 0 && cfg.kpiLayout === 'hero-first'
                      ? 'border-[#0A66FF]/40 bg-[#0A66FF]/10 text-white'
                      : 'border-white/[0.08] bg-[#111114]'
                  )}
                >
                  {kpiMetaMap[k]?.shortLabel || k}
                </div>
              ))}
            </div>
          )}

          {/* 12-Column Interactive Drag & Drop Grid */}
          {currentSlots.length === 0 ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-white/[0.1] text-xs text-zinc-500">
              Slide 0{activeSlide} vazio — adicione módulos na biblioteca abaixo.
            </div>
          ) : (
            <div
              className={cn(
                'grid grid-cols-12 grid-flow-dense gap-2.5',
                needsTwoRows ? 'auto-rows-[116px]' : 'auto-rows-[196px]'
              )}
            >
              {currentSlots.map((slot, idx) => {
                const meta = panelMetaMap[slot.id];
                const isSelected = selectedSlot?.id === slot.id;
                const isDragOver = dragOverId === slot.id && draggedId !== slot.id;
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
                    onClick={() => setSelectedId(slot.id)}
                    className={cn(
                      'group relative flex cursor-grab flex-col justify-between overflow-hidden rounded-xl border p-3 transition active:cursor-grabbing',
                      SPAN_CLASS[slot.colSpan],
                      needsTwoRows ? ROW_SPAN_CLASS[slot.rowSpan] : 'row-span-1',
                      isSelected
                        ? 'border-[#0A66FF] bg-[#0A66FF]/[0.11] ring-2 ring-[#0A66FF]/25'
                        : 'border-white/[0.1] bg-[#111116] hover:border-white/[0.22]',
                      isDragOver && 'border-emerald-400 bg-emerald-500/10'
                    )}
                  >
                    {/* Accent line */}
                    {slot.accent !== 'none' && (
                      <div className={cn('absolute inset-x-0 top-0 h-[2px]', ACCENT_LINE[slot.accent])} />
                    )}

                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <GripVertical className="h-3.5 w-3.5 shrink-0 text-zinc-600 group-hover:text-zinc-300" />
                        <span className="truncate text-xs font-semibold text-white">
                          {meta?.label}
                        </span>
                      </div>
                      <span className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                        #{idx + 1}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-zinc-400">
                      <span>
                        {slot.colSpan}/12 col · {slot.rowSpan}× alt
                      </span>
                      <span className="rounded border border-white/[0.08] bg-black/30 px-1.5 py-0.5 text-[9px] uppercase text-zinc-300">
                        {slot.variant}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* KPI Strip Bottom Preview */}
          {cfg.kpiPosition === 'bottom' && cfg.kpis.length > 0 && (
            <div
              className="mt-3 grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${cfg.kpis.length}, minmax(0, 1fr))` }}
            >
              {cfg.kpis.map((k) => (
                <div
                  key={k}
                  className="rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 text-center font-mono text-[10px] text-zinc-300"
                >
                  {kpiMetaMap[k]?.shortLabel || k}
                </div>
              ))}
            </div>
          )}

          {/* Mini Ticker */}
          {cfg.showBottomTicker && (
            <div className="mt-3 rounded-lg border border-white/[0.06] bg-[#101014] px-3 py-1 font-mono text-[10px] text-zinc-500">
              Ticker ao vivo · Líder · Praça destaque · D+0% · SLA ativo
            </div>
          )}
        </div>

        {/* INSPETOR DO CARD SELECIONADO */}
        {selectedSlot && (
          <div className="mt-4 rounded-xl border border-[#0A66FF]/25 bg-[#0C0C10] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="h-3.5 w-3.5 text-[#0A66FF]" />
                <span className="text-xs font-semibold text-white">
                  Editando: {panelMetaMap[selectedSlot.id]?.label}
                </span>
                <span className="font-mono text-[11px] text-zinc-500">
                  (Slide 0{activeSlide} · Posição #{selectedIndex + 1})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={selectedIndex <= 0}
                  onClick={() => moveSlot(activeSlide, selectedIndex, -1)}
                  className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/[0.09] disabled:opacity-30"
                  title="Mover antes"
                >
                  <ArrowLeft className="h-3 w-3" /> Antes
                </button>
                <button
                  type="button"
                  disabled={selectedIndex < 0 || selectedIndex >= currentSlots.length - 1}
                  onClick={() => moveSlot(activeSlide, selectedIndex, 1)}
                  className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/[0.09] disabled:opacity-30"
                  title="Mover depois"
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

            <div className="mt-3.5 grid gap-4 lg:grid-cols-2">
              {/* Largura (colSpan) */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  <Columns3 className="h-3 w-3" /> Largura na Grade (12 col)
                </div>
                <div className="grid grid-cols-6 gap-1">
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

              {/* Altura (rowSpan) */}
              <div className="space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Altura do Card
                </div>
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
              </div>

              {/* Formato / Densidade Interna */}
              <div className="space-y-1.5">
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

              {/* Linha de Ênfase Superior */}
              <div className="space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Linha Superior de Ênfase
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      { v: 'none', label: 'Neutra', dot: 'bg-zinc-600' },
                      { v: 'brand', label: 'Azul', dot: 'bg-[#0A66FF]' },
                      { v: 'emerald', label: 'Verde', dot: 'bg-emerald-500' },
                      { v: 'amber', label: 'Âmbar', dot: 'bg-amber-400' },
                    ] as const
                  ).map((a) => (
                    <button
                      key={a.v}
                      type="button"
                      onClick={() => updateSlotProps(selectedSlot.id, { accent: a.v })}
                      className={cn(
                        'inline-flex items-center justify-center gap-1 rounded-md border py-1.5 text-[11px] transition',
                        selectedSlot.accent === a.v
                          ? 'border-white/30 bg-white/[0.1] font-medium text-white'
                          : 'border-white/[0.08] bg-[#121216] text-zinc-400 hover:text-white'
                      )}
                    >
                      <span className={cn('h-1.5 w-1.5 rounded-full', a.dot)} />
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BIBLIOTECA PARA ADICIONAR AO SLIDE ATUAL */}
        <div className="mt-5 border-t border-white/[0.07] pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              Biblioteca de Módulos · Adicionar ao Slide 0{activeSlide} ({currentSlots.length}/6)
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

          {currentSlots.length >= 6 ? (
            <p className="text-xs text-zinc-500">
              Limite de 6 cards no Slide 0{activeSlide} atingido. Remova um ou adicione no outro slide.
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
                  className="flex items-start justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#0D0D11] p-3 text-left transition hover:border-[#0A66FF]/45 hover:bg-[#0A66FF]/[0.06]"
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

      {/* APARÊNCIA GLOBAL, FORMATO DOS KPIs & ATMOSFERA */}
      <SpotlightCard className="p-5">
        <h3 className="mb-4 text-sm font-semibold text-white">
          Aparência Global, Estilo dos Cards &amp; Comportamento
        </h3>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-2">
            <div className="text-xs text-zinc-400">Formato dos KPIs</div>
            <SegmentedControl
              layoutId="tv-kpi-layout"
              value={cfg.kpiLayout}
              onChange={(kpiLayout) => setCfg((p) => ({ ...p, kpiLayout }))}
              options={[
                { value: 'bento', label: 'Bento' },
                { value: 'strip', label: 'Faixa' },
                { value: 'hero-first', label: '1º Hero' },
                { value: 'minimal', label: 'Clean' },
              ]}
            />
          </div>

          <div className="space-y-2">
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

          <div className="space-y-2">
            <div className="text-xs text-zinc-400">Superfície dos Cards</div>
            <SegmentedControl
              layoutId="tv-surface"
              value={cfg.surfaceStyle}
              onChange={(surfaceStyle) => setCfg((p) => ({ ...p, surfaceStyle }))}
              options={[
                { value: 'bezel', label: 'Double-Bezel' },
                { value: 'glass', label: 'Translúcido' },
                { value: 'flat', label: 'Hairline' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs text-zinc-400">Cabeçalho da TV</div>
            <SegmentedControl
              layoutId="tv-header-style"
              value={cfg.headerStyle}
              onChange={(headerStyle) => setCfg((p) => ({ ...p, headerStyle }))}
              options={[
                { value: 'editorial', label: 'Editorial' },
                { value: 'compact', label: 'Compacto' },
                { value: 'minimal', label: 'Mínimo' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs text-zinc-400">Espaçamento / Densidade</div>
            <SegmentedControl
              layoutId="tv-density"
              value={cfg.density}
              onChange={(density) => setCfg((p) => ({ ...p, density }))}
              options={[
                { value: 'compact', label: 'Compacta' },
                { value: 'balanced', label: 'Equilibrada' },
                { value: 'spacious', label: 'Espaçosa' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs text-zinc-400">Rotação de Slides</div>
            <div className="flex flex-wrap gap-2">
              <SegmentedControl
                layoutId="tv-mode"
                value={cfg.mode}
                onChange={(mode) => setCfg((p) => ({ ...p, mode }))}
                options={[
                  { value: 'carousel', label: '2 Slides' },
                  { value: 'single', label: 'Tela Única' },
                ]}
              />
              {cfg.mode === 'carousel' && (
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

          <div className="space-y-2">
            <div className="text-xs text-zinc-400">Marca EntreGO no Fundo</div>
            <SegmentedControl
              layoutId="tv-ambient"
              value={cfg.ambientIntensity}
              onChange={(ambientIntensity) => setCfg((p) => ({ ...p, ambientIntensity }))}
              options={[
                { value: 'highlight', label: 'Destaque' },
                { value: 'subtle', label: 'Sutil' },
                { value: 'off', label: 'Off' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs text-zinc-400">Notificações &amp; Rodapé</div>
            <div className="flex flex-col gap-1.5 pt-0.5 text-xs text-zinc-300">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={cfg.celebrationVisual}
                  onChange={(e) => setCfg((p) => ({ ...p, celebrationVisual: e.target.checked }))}
                  className="h-3.5 w-3.5 accent-[#0A66FF]"
                />
                <span>Banner ao liberar</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={cfg.celebrationSound}
                  onChange={(e) => setCfg((p) => ({ ...p, celebrationSound: e.target.checked }))}
                  className="h-3.5 w-3.5 accent-[#0A66FF]"
                />
                <span>Toque sonoro sutil</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={cfg.showBottomTicker}
                  onChange={(e) => setCfg((p) => ({ ...p, showBottomTicker: e.target.checked }))}
                  className="h-3.5 w-3.5 accent-[#0A66FF]"
                />
                <span>Ticker ao vivo no rodapé</span>
              </label>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* FAIXA DE KPIs (8 OPÇÕES, ATÉ 6 ATIVOS) */}
      <SpotlightCard className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Indicadores da Faixa de KPIs</h3>
            <p className="text-xs text-zinc-500">
              Escolha até 6 indicadores entre os 8 disponíveis e ajuste a ordem (o #1 vira destaque no modo &ldquo;1º Hero&rdquo;).
            </p>
          </div>
          <span className="font-mono text-xs text-zinc-400">{cfg.kpis.length} / 6 ativos</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TV_KPI_CATALOG.map((k) => {
            const idx = cfg.kpis.indexOf(k.id);
            const active = idx >= 0;
            return (
              <div
                key={k.id}
                className={cn(
                  'flex flex-col justify-between rounded-xl border p-3.5 transition',
                  active
                    ? 'border-[#0A66FF]/40 bg-[#0A66FF]/[0.06]'
                    : 'border-white/[0.07] bg-[#0D0D10]'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: k.accent }} />
                      {k.label}
                    </div>
                    <p className="mt-1 text-[11px] text-zinc-500">{k.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleKpi(k.id)}
                    className={cn(
                      'shrink-0 rounded-md px-2 py-1 text-[11px] font-medium transition',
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
                      Posição #{idx + 1}
                      {idx === 0 && cfg.kpiLayout === 'hero-first' ? ' · HERO' : ''}
                    </span>
                    <div className="flex items-center gap-1">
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
    </div>
  );
}
