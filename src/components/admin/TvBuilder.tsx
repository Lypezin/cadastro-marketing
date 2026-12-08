'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Check,
  ExternalLink,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import {
  DEFAULT_TV_CONFIG,
  TV_KPI_CATALOG,
  TV_PANEL_CATALOG,
  TV_PRESETS,
  type TvConfig,
  type TvKpiId,
  type TvPanelId,
} from '@/lib/tv-config';

export function TvBuilder({
  initialConfig,
  onSaved,
}: {
  initialConfig: TvConfig;
  onSaved: (cfg: TvConfig) => void;
}) {
  const [cfg, setCfg] = useState<TvConfig>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setCfg(initialConfig);
  }, [initialConfig]);

  const kpiMetaMap = Object.fromEntries(TV_KPI_CATALOG.map((k) => [k.id, k]));
  const panelMetaMap = Object.fromEntries(TV_PANEL_CATALOG.map((p) => [p.id, p]));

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

  const addPanelToSlide = (slide: 1 | 2, id: TvPanelId) => {
    setCfg((prev) => {
      const key = slide === 1 ? 'slide1Panels' : 'slide2Panels';
      if (prev[key].includes(id) || prev[key].length >= 4) return prev;
      return { ...prev, [key]: [...prev[key], id] };
    });
  };

  const removePanelFromSlide = (slide: 1 | 2, id: TvPanelId) => {
    setCfg((prev) => {
      const key = slide === 1 ? 'slide1Panels' : 'slide2Panels';
      if (slide === 1 && prev.slide1Panels.length <= 1) return prev;
      return { ...prev, [key]: prev[key].filter((p) => p !== id) };
    });
  };

  const movePanel = (slide: 1 | 2, idx: number, dir: -1 | 1) => {
    setCfg((prev) => {
      const key = slide === 1 ? 'slide1Panels' : 'slide2Panels';
      const next = [...prev[key]];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, [key]: next };
    });
  };

  const swapPanelSlide = (fromSlide: 1 | 2, id: TvPanelId) => {
    setCfg((prev) => {
      const toSlide = fromSlide === 1 ? 2 : 1;
      const fromKey = fromSlide === 1 ? 'slide1Panels' : 'slide2Panels';
      const toKey = toSlide === 1 ? 'slide1Panels' : 'slide2Panels';
      if (fromSlide === 1 && prev.slide1Panels.length <= 1) return prev;
      if (prev[toKey].includes(id) || prev[toKey].length >= 4) return prev;
      return {
        ...prev,
        [fromKey]: prev[fromKey].filter((p) => p !== id),
        [toKey]: [...prev[toKey], id],
      };
    });
  };

  const handleSave = async (configToSave: TvConfig = cfg) => {
    setSaving(true);
    try {
      const res = await fetch('/api/tv-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: configToSave }),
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
    handleSave(DEFAULT_TV_CONFIG);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho de ações */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-white">
            Construtor Modular da TV
          </h2>
          <p className="text-xs text-zinc-500">
            Escolha exatamente quais KPIs e painéis aparecem na TV. Ao salvar, a TV atualiza sozinha em tempo real.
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

          <Link
            href="/tv"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-2 text-xs font-medium text-zinc-200 hover:border-white/[0.16]"
          >
            <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
            Abrir TV
          </Link>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A66FF] px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {savedFlag ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? 'Aplicando…' : savedFlag ? 'Aplicado na TV!' : 'Aplicar na TV Agora'}
          </button>
        </div>
      </div>

      {/* PRESETS DE 1 CLIQUE */}
      <div className="grid gap-3 md:grid-cols-3">
        {TV_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => setCfg(preset.config)}
            className="spotlight-card flex flex-col items-start rounded-xl p-4 text-left"
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              Preset rápido
            </span>
            <span className="mt-1 text-sm font-semibold text-white">{preset.name}</span>
            <span className="mt-1 text-xs text-zinc-500">{preset.description}</span>
          </button>
        ))}
      </div>

      {/* PREVIEW ESQUEMÁTICO EM TEMPO REAL */}
      <SpotlightCard className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            <Sparkles className="h-3.5 w-3.5 text-[#0A66FF]" />
            Prévia da Distribuição na Tela (16:9)
          </span>
          <span className="font-mono text-[11px] text-zinc-500">
            {cfg.kpis.length} KPIs · {cfg.mode === 'carousel' && cfg.slide2Panels.length > 0 ? `2 slides (${cfg.carouselIntervalSec}s)` : 'Tela única'}
          </span>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {([1, 2] as const).map((slideNum) => {
            const panels = slideNum === 1 ? cfg.slide1Panels : cfg.slide2Panels;
            const disabled = slideNum === 2 && (cfg.mode === 'single' || panels.length === 0);
            return (
              <div
                key={slideNum}
                className={`rounded-xl border border-white/[0.08] bg-[#09090B] p-3.5 ${
                  disabled ? 'opacity-40' : ''
                }`}
              >
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  <span>Slide 0{slideNum}</span>
                  <span>{disabled ? 'Inativo' : `${panels.length} painel(is)`}</span>
                </div>

                {/* Mini faixa KPIs */}
                {cfg.kpis.length > 0 && (
                  <div
                    className="mb-2 grid gap-1.5"
                    style={{ gridTemplateColumns: `repeat(${cfg.kpis.length}, minmax(0, 1fr))` }}
                  >
                    {cfg.kpis.map((k) => (
                      <div
                        key={k}
                        className="truncate rounded-md border border-white/[0.07] bg-[#111114] px-2 py-1.5 text-center font-mono text-[10px] text-zinc-300"
                      >
                        {kpiMetaMap[k]?.label.split(' ')[0]}
                      </div>
                    ))}
                  </div>
                )}

                {/* Mini área de painéis */}
                <div
                  className="grid h-24 gap-1.5"
                  style={{
                    gridTemplateColumns:
                      panels.length <= 1
                        ? '1fr'
                        : panels.length === 4
                          ? 'repeat(2, 1fr)'
                          : `repeat(${panels.length}, minmax(0, 1fr))`,
                  }}
                >
                  {panels.length === 0 ? (
                    <div className="flex items-center justify-center rounded-md border border-dashed border-white/[0.08] text-[11px] text-zinc-600">
                      Sem painéis neste slide
                    </div>
                  ) : (
                    panels.map((p) => (
                      <div
                        key={p}
                        className="flex items-center justify-center rounded-md border border-[#0A66FF]/25 bg-[#0A66FF]/[0.07] px-2 text-center text-[11px] font-medium text-zinc-200"
                      >
                        {panelMetaMap[p]?.label}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </SpotlightCard>

      {/* CONFIGURAÇÕES GLOBAIS DA TV */}
      <SpotlightCard className="p-5">
        <h3 className="mb-4 text-sm font-semibold text-white">Comportamento &amp; Atmosfera</h3>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <div className="text-xs text-zinc-400">Modo de Exibição</div>
            <SegmentedControl
              layoutId="tv-mode"
              value={cfg.mode}
              onChange={(mode) => setCfg((p) => ({ ...p, mode }))}
              options={[
                { value: 'carousel', label: 'Carrossel 2 Slides' },
                { value: 'single', label: 'Tela Única' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs text-zinc-400">Tempo do Carrossel</div>
            <SegmentedControl
              layoutId="tv-interval"
              value={String(cfg.carouselIntervalSec) as '15' | '25' | '40' | '60'}
              onChange={(v) =>
                setCfg((p) => ({ ...p, carouselIntervalSec: Number(v) as 15 | 25 | 40 | 60 }))
              }
              options={[
                { value: '15', label: '15s' },
                { value: '25', label: '25s' },
                { value: '40', label: '40s' },
                { value: '60', label: '60s' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs text-zinc-400">Fundo Animado EntreGO</div>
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

          <div className="space-y-2.5">
            <div className="text-xs text-zinc-400">Alertas em Nova Liberação</div>
            <div className="flex flex-col gap-2 pt-0.5 text-xs text-zinc-300">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={cfg.celebrationVisual}
                  onChange={(e) => setCfg((p) => ({ ...p, celebrationVisual: e.target.checked }))}
                  className="h-3.5 w-3.5 accent-[#0A66FF]"
                />
                <span>Banner discreto ao liberar</span>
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
                <span>Faixa resumo no rodapé</span>
              </label>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* FAIXA DE KPIs */}
      <SpotlightCard className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Faixa Superior de KPIs</h3>
            <p className="text-xs text-zinc-500">
              Ative ou desative os cards do topo da TV e ajuste a ordem de exibição.
            </p>
          </div>
          <span className="font-mono text-xs text-zinc-400">{cfg.kpis.length} / 6 ativos</span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {TV_KPI_CATALOG.map((k) => {
            const idx = cfg.kpis.indexOf(k.id);
            const active = idx >= 0;
            return (
              <div
                key={k.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                  active
                    ? 'border-[#0A66FF]/40 bg-[#0A66FF]/[0.06]'
                    : 'border-white/[0.07] bg-[#0D0D10]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-white">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: k.accent }} />
                      {k.label}
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">{k.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleKpi(k.id)}
                    className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? 'bg-[#0A66FF] text-white'
                        : 'border border-white/[0.1] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    {active ? 'Ativo' : 'Adicionar'}
                  </button>
                </div>

                {active && (
                  <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2 text-[11px] text-zinc-400">
                    <span className="font-mono">Posição #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveKpi(idx, -1)}
                        className="rounded p-1 hover:bg-white/[0.08] disabled:opacity-30"
                        title="Mover para esquerda"
                      >
                        <ArrowUp className="h-3 w-3 -rotate-90" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === cfg.kpis.length - 1}
                        onClick={() => moveKpi(idx, 1)}
                        className="rounded p-1 hover:bg-white/[0.08] disabled:opacity-30"
                        title="Mover para direita"
                      >
                        <ArrowDown className="h-3 w-3 -rotate-90" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </SpotlightCard>

      {/* PAINÉIS POR SLIDE + BIBLIOTECA */}
      <div className="grid gap-5 lg:grid-cols-2">
        {([1, 2] as const).map((slideNum) => {
          const panels = slideNum === 1 ? cfg.slide1Panels : cfg.slide2Panels;
          const available = TV_PANEL_CATALOG.filter((p) => !panels.includes(p.id));
          return (
            <SpotlightCard key={slideNum} className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Slide 0{slideNum} {slideNum === 1 ? '· Principal' : '· Secundário'}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Até 4 painéis por slide (grid adapta automaticamente).
                  </p>
                </div>
                <span className="font-mono text-xs text-zinc-400">{panels.length} / 4</span>
              </div>

              {/* Lista de painéis ativos no slide */}
              <div className="space-y-2">
                {panels.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/[0.09] py-6 text-center text-xs text-zinc-500">
                    Nenhum painel neste slide. Adicione um abaixo.
                  </div>
                ) : (
                  panels.map((pid, idx) => {
                    const meta = panelMetaMap[pid];
                    return (
                      <div
                        key={pid}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#0D0D10] px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-white">{meta?.label}</div>
                          <div className="truncate text-[11px] text-zinc-500">{meta?.description}</div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => movePanel(slideNum, idx, -1)}
                            className="rounded p-1.5 text-zinc-400 hover:bg-white/[0.07] hover:text-white disabled:opacity-25"
                            title="Subir"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === panels.length - 1}
                            onClick={() => movePanel(slideNum, idx, 1)}
                            className="rounded p-1.5 text-zinc-400 hover:bg-white/[0.07] hover:text-white disabled:opacity-25"
                            title="Descer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => swapPanelSlide(slideNum, pid)}
                            className="rounded p-1.5 text-zinc-400 hover:bg-white/[0.07] hover:text-white"
                            title={`Mover para Slide 0${slideNum === 1 ? 2 : 1}`}
                          >
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={slideNum === 1 && panels.length <= 1}
                            onClick={() => removePanelFromSlide(slideNum, pid)}
                            className="rounded p-1.5 text-zinc-400 hover:bg-red-500/15 hover:text-red-400 disabled:opacity-25"
                            title="Remover do slide"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Adicionar módulos disponíveis */}
              {panels.length < 4 && available.length > 0 && (
                <div className="mt-4 border-t border-white/[0.07] pt-3">
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Adicionar módulo ao Slide 0{slideNum}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {available.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => addPanelToSlide(slideNum, m.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-300 transition hover:border-[#0A66FF]/50 hover:bg-[#0A66FF]/15 hover:text-white"
                      >
                        <Plus className="h-3 w-3 text-[#0A66FF]" />
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
}
