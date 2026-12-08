'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Pause,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { TvKpiCard, TvPanelWidget } from '@/components/tv/TvWidgets';
import { BrandAmbientBackground } from '@/components/ui/BrandAmbientBackground';
import { EntregoLogo } from '@/components/ui/EntregoLogo';
import { LiveStatusPill } from '@/components/ui/LiveStatusPill';
import { isBusinessHoursSP } from '@/lib/domain';
import { getSupabaseBrowserClient } from '@/lib/supabase-client';
import { DEFAULT_TV_CONFIG, sanitizeTvConfig, type TvConfig, type TvPanelId } from '@/lib/tv-config';
import type { DashboardTVPayload } from '@/lib/types';

function playSubtleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.11;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.44);
    });
  } catch {
    // autoplay policy
  }
}

function formatTimeSP(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function kpiGridColsClass(count: number): string {
  if (count <= 1) return 'grid-cols-1';
  if (count === 2) return 'grid-cols-2';
  if (count === 3) return 'grid-cols-3';
  if (count === 4) return 'grid-cols-4';
  if (count === 5) return 'grid-cols-5';
  return 'grid-cols-6';
}

function panelGridClass(panels: TvPanelId[]): string {
  const n = panels.length;
  if (n <= 1) return 'grid-cols-1';
  if (n === 2) {
    if (panels[0] === 'panel_evolucao_7d') return 'grid-cols-[1.3fr_0.7fr]';
    if (panels[1] === 'panel_evolucao_7d') return 'grid-cols-[0.7fr_1.3fr]';
    return 'grid-cols-2';
  }
  if (n === 3) return 'grid-cols-[1.12fr_1.03fr_0.85fr]';
  return 'grid-cols-2 grid-rows-2';
}

export default function TVPage() {
  const [data, setData] = useState<DashboardTVPayload | null>(null);
  const [tvConfig, setTvConfig] = useState<TvConfig>(DEFAULT_TV_CONFIG);
  const [error, setError] = useState<string | null>(null);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [clock, setClock] = useState({ hm: '--:--', sec: '--', data: '' });

  const [slide, setSlide] = useState<0 | 1>(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [soundOverride, setSoundOverride] = useState<boolean | null>(null);
  const [showControls, setShowControls] = useState(false);
  const [queuePage, setQueuePage] = useState(0);

  const [celebrating, setCelebrating] = useState<string | null>(null);
  const prevLibRef = useRef<number | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const effectiveSound = soundOverride !== null ? soundOverride : tvConfig.celebrationSound;

  const fetchTV = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard?mode=tv', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as DashboardTVPayload;

      const cfg = sanitizeTvConfig(json.tvConfig);
      setTvConfig(cfg);

      if (prevLibRef.current !== null && json.daySummary.totais.lib > prevLibRef.current) {
        const diff = json.daySummary.totais.lib - prevLibRef.current;
        if (cfg.celebrationVisual) {
          setCelebrating(
            `+${diff} ${diff === 1 ? 'cadastro liberado' : 'cadastros liberados'}`
          );
          setTimeout(() => setCelebrating(null), 5500);
        }
        if (effectiveSound) playSubtleChime();
      }
      prevLibRef.current = json.daySummary.totais.lib;
      setData(json);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sem conexão');
    }
  }, [effectiveSound]);

  const triggerSync = useCallback(
    async (force = false) => {
      if (syncing) return;
      setSyncing(true);
      try {
        await fetch('/api/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ force, cooldownSec: 180 }),
        });
        await fetchTV();
      } catch {
        // silencioso na TV
      } finally {
        setSyncing(false);
      }
    },
    [fetchTV, syncing]
  );

  // Relógio Brasília
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).formatToParts(now);
      const h = parts.find((p) => p.type === 'hour')?.value ?? '--';
      const m = parts.find((p) => p.type === 'minute')?.value ?? '--';
      const s = parts.find((p) => p.type === 'second')?.value ?? '--';
      setClock({
        hm: `${h}:${m}`,
        sec: s,
        data: now.toLocaleDateString('pt-BR', {
          timeZone: 'America/Sao_Paulo',
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        }),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Supabase Realtime: ouve dados (sync_state) E layout modular (tv_layout_config)!
  useEffect(() => {
    fetchTV();
    const sb = getSupabaseBrowserClient();
    const channel = sb
      .channel('tv-modular-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sync_state' }, () => fetchTV())
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tv_layout_config' },
        (payload) => {
          const next = (payload.new as { config?: unknown } | null)?.config;
          if (next) {
            setTvConfig(sanitizeTvConfig(next));
          } else {
            fetchTV();
          }
        }
      )
      .subscribe((status) => setRealtimeConnected(status === 'SUBSCRIBED'));

    const pollId = setInterval(() => {
      if (!document.hidden) fetchTV();
    }, 90000);

    return () => {
      clearInterval(pollId);
      sb.removeChannel(channel);
    };
  }, [fetchTV]);

  // Auto-sync em horário comercial se last_full_sync_at > 3 min
  useEffect(() => {
    const checkAutoSync = () => {
      if (document.hidden || !isBusinessHoursSP()) return;
      const last = data?.syncState?.last_full_sync_at;
      const ageMs = last ? Date.now() - new Date(last).getTime() : Infinity;
      if (ageMs > 3 * 60 * 1000 && !data?.syncState?.in_progress) {
        triggerSync(false);
      }
    };
    const id = setInterval(checkAutoSync, 60000);
    return () => clearInterval(id);
  }, [data?.syncState?.in_progress, data?.syncState?.last_full_sync_at, triggerSync]);

  const hasSecondSlide = tvConfig.mode === 'carousel' && tvConfig.slide2Panels.length > 0;
  const activeSlide: 0 | 1 = hasSecondSlide ? slide : 0;
  const carouselActive = hasSecondSlide && !carouselPaused;

  useEffect(() => {
    if (!carouselActive) return;
    const id = setInterval(() => {
      setSlide((s) => (s === 0 ? 1 : 0));
    }, tvConfig.carouselIntervalSec * 1000);
    return () => clearInterval(id);
  }, [carouselActive, tvConfig.carouselIntervalSec]);

  // Paginação global da fila
  useEffect(() => {
    const id = setInterval(() => setQueuePage((p) => p + 1), 8000);
    return () => clearInterval(id);
  }, []);

  const handleMouseMove = () => {
    setShowControls(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setShowControls(false), 3800);
  };

  if (!data) {
    return (
      <div className="relative flex h-screen w-screen flex-col items-center justify-center gap-6 bg-[#09090B]">
        <BrandAmbientBackground variant="tv" intensity={tvConfig.ambientIntensity} />
        <EntregoLogo variant="full" className="relative z-10 h-10" />
        <p className="relative z-10 font-mono text-xs tracking-widest text-zinc-500 uppercase">
          {error ? `Reconectando · ${error}` : 'Inicializando telemetria ao vivo…'}
        </p>
      </div>
    );
  }

  const { syncState } = data;
  const lastUpdateIso =
    syncState.last_webhook_at &&
    (!syncState.last_full_sync_at || syncState.last_webhook_at > syncState.last_full_sync_at)
      ? syncState.last_webhook_at
      : syncState.last_full_sync_at;

  const activePanels = activeSlide === 0 ? tvConfig.slide1Panels : tvConfig.slide2Panels;

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`relative flex h-screen w-screen flex-col overflow-hidden bg-[#09090B] select-none ${
        showControls ? 'cursor-default' : 'cursor-none'
      }`}
    >
      <BrandAmbientBackground variant="tv" intensity={tvConfig.ambientIntensity} />

      {/* Barra ultrafina de progresso do carrossel */}
      {carouselActive && (
        <div className="fixed inset-x-0 top-0 z-40 h-[2px] bg-white/[0.04]">
          <motion.div
            key={`progress-${activeSlide}-${tvConfig.carouselIntervalSec}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: tvConfig.carouselIntervalSec, ease: 'linear' }}
            className="h-full origin-left bg-[#0A66FF]"
          />
        </div>
      )}

      {/* Notificação discreta de nova liberação */}
      <AnimatePresence>
        {celebrating && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="pointer-events-none fixed left-1/2 top-[2.2vh] z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-emerald-500/30 bg-[#111114]/95 px-5 py-2 text-[1.8vh] font-medium text-emerald-400 shadow-2xl"
          >
            <CheckCircle2 className="h-[2vh] w-[2vh]" />
            <span>{celebrating}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dock flutuante no hover */}
      <div
        className={`fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/[0.1] bg-[#111114]/95 px-3 py-1.5 text-xs text-zinc-300 shadow-2xl backdrop-blur-md transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {hasSecondSlide && (
          <>
            <button
              onClick={() => setSlide((s) => (s === 0 ? 1 : 0))}
              className="flex items-center gap-1 rounded-full px-2.5 py-1 hover:bg-white/[0.07]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span className="font-mono text-[11px]">
                {activeSlide === 0 ? 'Slide 01/02' : 'Slide 02/02'}
              </span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setCarouselPaused((v) => !v)}
              className="flex items-center gap-1.5 rounded-full px-2.5 py-1 hover:bg-white/[0.07]"
            >
              {!carouselPaused ? (
                <Pause className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Play className="h-3.5 w-3.5 text-zinc-400" />
              )}
              <span>{!carouselPaused ? 'Auto' : 'Pausado'}</span>
            </button>
            <div className="mx-1 h-3.5 w-px bg-white/[0.1]" />
          </>
        )}
        <button
          onClick={() => setSoundOverride(!effectiveSound)}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 hover:bg-white/[0.07]"
        >
          {effectiveSound ? (
            <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-zinc-500" />
          )}
          <span>Som</span>
        </button>
        <button
          onClick={() => triggerSync(true)}
          disabled={syncing}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 hover:bg-white/[0.07] disabled:opacity-40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin text-[#0A66FF]' : ''}`} />
          <span>Sync</span>
        </button>
        <div className="mx-1 h-3.5 w-px bg-white/[0.1]" />
        <Link
          href="/?tab=tv-builder"
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 hover:bg-white/[0.07]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#0A66FF]" />
          <span>Personalizar TV</span>
        </Link>
        <Link
          href="/"
          className="flex items-center gap-1.5 rounded-full bg-[#0A66FF] px-3 py-1 font-medium text-white hover:brightness-110"
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          <span>Painel</span>
        </Link>
      </div>

      {/* HEADER EDITORIAL */}
      <header className="relative z-10 flex shrink-0 items-center justify-between border-b border-white/[0.07] px-[2.4vw] py-[1.4vh]">
        <div className="flex items-center gap-[1.4vw]">
          <EntregoLogo variant="full" className="h-[3.9vh] w-auto" />
          <div className="h-[3vh] w-px bg-white/[0.1]" />
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-[2.05vh] font-semibold tracking-tight text-white">
                Controle de Liberação
              </h1>
              <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[1.15vh] text-zinc-400">
                {hasSecondSlide ? `SLIDE 0${activeSlide + 1} / 02` : 'TELA ÚNICA'}
              </span>
            </div>
            <p className="text-[1.25vh] tracking-wide text-zinc-500">
              Operação Marketing · Entrego Itaim
            </p>
          </div>
        </div>

        <div className="flex items-center gap-[1.8vw]">
          <LiveStatusPill
            connected={realtimeConnected}
            syncing={syncState.in_progress || syncing}
            error={error}
            updatedLabel={formatTimeSP(lastUpdateIso)}
            className="px-3 py-1.5 text-[1.25vh]"
          />
          <div className="text-right">
            <div className="font-mono text-[3.6vh] font-semibold leading-none tracking-tight tabular-nums text-white">
              {clock.hm}
              <span className="text-[2vh] text-zinc-500">:{clock.sec}</span>
            </div>
            <div className="mt-[0.3vh] text-[1.25vh] capitalize text-zinc-500">{clock.data}</div>
          </div>
        </div>
      </header>

      {/* BODY MODULAR */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-[1.5vh] px-[2.4vw] py-[1.6vh]">
        {/* Faixa de KPIs configuráveis com Double-Bezel */}
        {tvConfig.kpis.length > 0 && (
          <div className="bezel-shell shrink-0">
            <section
              className={`bezel-core grid divide-x divide-white/[0.07] overflow-hidden ${kpiGridColsClass(
                tvConfig.kpis.length
              )}`}
            >
              {tvConfig.kpis.map((kpiId) => (
                <TvKpiCard
                  key={kpiId}
                  id={kpiId}
                  data={data}
                  compact={tvConfig.kpis.length >= 5}
                />
              ))}
            </section>
          </div>
        )}

        {/* Área de Painéis Modulares com transição suave entre slides */}
        <div className="min-h-0 flex-1">
          <AnimatePresence mode="wait">
            <motion.section
              key={`slide-${activeSlide}-${activePanels.join(',')}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
              className={`grid h-full min-h-0 gap-[1.3vw] ${panelGridClass(activePanels)}`}
            >
              {activePanels.map((panelId) => (
                <TvPanelWidget
                  key={panelId}
                  id={panelId}
                  data={data}
                  queuePage={queuePage}
                />
              ))}
            </motion.section>
          </AnimatePresence>
        </div>

        {/* Ticker Operacional Discreto no Rodapé */}
        {tvConfig.showBottomTicker && data.insights && (
          <footer className="flex shrink-0 items-center justify-between rounded-xl border border-white/[0.06] bg-[#111114]/75 px-[1.4vw] py-[0.85vh] font-mono text-[1.25vh] text-zinc-400">
            <div className="flex items-center gap-[1.6vw] truncate">
              <span className="inline-flex items-center gap-1.5 text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0A66FF]" />
                Líder:{' '}
                <strong className="text-white">
                  {data.insights.topAttendant
                    ? `${data.insights.topAttendant.name} (${data.insights.topAttendant.lib} lib)`
                    : '—'}
                </strong>
              </span>
              <span className="text-zinc-700">|</span>
              <span>
                Praça destaque:{' '}
                <strong className="text-zinc-200">
                  {data.insights.topRegion ? data.insights.topRegion.name : '—'}
                </strong>
              </span>
              <span className="text-zinc-700">|</span>
              <span>
                Mesmo dia (D+0):{' '}
                <strong className="text-emerald-400">{data.insights.sameDayRatePct}%</strong>
                <span className="text-zinc-500"> · média {data.insights.avgLeadTimeDays}d</span>
              </span>
            </div>
            <div className="shrink-0 text-zinc-500">
              Pipeline Status · <span className="text-zinc-300">{syncState.total_leads}</span> leads ativos
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}
