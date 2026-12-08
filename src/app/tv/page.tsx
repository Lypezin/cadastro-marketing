'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { BrandAmbientBackground } from '@/components/ui/BrandAmbientBackground';
import { ConversionBar } from '@/components/ui/ConversionBar';
import { EntregoLogo } from '@/components/ui/EntregoLogo';
import { LiveStatusPill } from '@/components/ui/LiveStatusPill';
import { Sparkline } from '@/components/ui/Sparkline';
import { isBusinessHoursSP } from '@/lib/domain';
import { getSupabaseBrowserClient } from '@/lib/supabase-client';
import type { DashboardTVPayload } from '@/lib/types';

const CAROUSEL_INTERVAL_MS = 28000;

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

function DeltaCaption({ atual, ontem }: { atual: number; ontem: number }) {
  const diff = atual - ontem;
  if (ontem === 0 && atual === 0) {
    return <span className="font-mono text-[1.3vh] text-zinc-600">ontem: 0</span>;
  }
  if (diff > 0) {
    return (
      <span className="font-mono text-[1.3vh] text-emerald-400">
        +{diff} vs ontem ({ontem})
      </span>
    );
  }
  return (
    <span className="font-mono text-[1.3vh] text-zinc-500">
      ontem: {ontem}
    </span>
  );
}

function stageDotColor(etapa: string): string {
  const n = etapa.toLowerCase();
  if (n.includes('voltou') || n.includes('cancel')) return 'bg-amber-400';
  if (n.includes('aguardando')) return 'bg-emerald-400';
  return 'bg-[#0A66FF]';
}

export default function TVPage() {
  const [data, setData] = useState<DashboardTVPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [clock, setClock] = useState({ hm: '--:--', sec: '--', data: '' });

  const [slide, setSlide] = useState<0 | 1>(0);
  const [carouselOn, setCarouselOn] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [queuePage, setQueuePage] = useState(0);

  const [celebrating, setCelebrating] = useState<string | null>(null);
  const prevLibRef = useRef<number | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchTV = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard?mode=tv', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as DashboardTVPayload;

      if (prevLibRef.current !== null && json.daySummary.totais.lib > prevLibRef.current) {
        const diff = json.daySummary.totais.lib - prevLibRef.current;
        setCelebrating(
          `+${diff} ${diff === 1 ? 'cadastro liberado' : 'cadastros liberados'}`
        );
        if (soundOn) playSubtleChime();
        setTimeout(() => setCelebrating(null), 5500);
      }
      prevLibRef.current = json.daySummary.totais.lib;
      setData(json);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sem conexão');
    }
  }, [soundOn]);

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

  useEffect(() => {
    fetchTV();
    const sb = getSupabaseBrowserClient();
    const channel = sb
      .channel('tv-telemetry')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sync_state' }, () => fetchTV())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'daily_costs' }, () => fetchTV())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'period_costs' }, () => fetchTV())
      .subscribe((status) => setRealtimeConnected(status === 'SUBSCRIBED'));

    const pollId = setInterval(() => {
      if (!document.hidden) fetchTV();
    }, 90000);

    return () => {
      clearInterval(pollId);
      sb.removeChannel(channel);
    };
  }, [fetchTV]);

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

  useEffect(() => {
    if (!carouselOn) return;
    const id = setInterval(() => {
      setSlide((s) => (s === 0 ? 1 : 0));
    }, CAROUSEL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [carouselOn]);

  const fila = useMemo(() => data?.daySummary.filaAguardando ?? [], [data]);
  const ITEMS_PER_PAGE = 7;
  const totalQueuePages = Math.max(1, Math.ceil(fila.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (totalQueuePages <= 1) {
      setQueuePage(0);
      return;
    }
    const id = setInterval(() => setQueuePage((p) => (p + 1) % totalQueuePages), 8000);
    return () => clearInterval(id);
  }, [totalQueuePages]);

  const visibleQueue = useMemo(() => {
    const start = (queuePage % totalQueuePages) * ITEMS_PER_PAGE;
    return fila.slice(start, start + ITEMS_PER_PAGE).map((item, idx) => ({
      item,
      rank: start + idx + 1,
    }));
  }, [fila, queuePage, totalQueuePages]);

  // Ranking dinâmico de atendentes (lib DESC, env DESC; mantém Outros no fim)
  const rankedAtendentes = useMemo(() => {
    if (!data?.daySummary.porAtendente) return [];
    const list = [...data.daySummary.porAtendente];
    const outros = list.filter((a) => a.rotulo === 'Outros');
    const named = list
      .filter((a) => a.rotulo !== 'Outros')
      .sort((a, b) => b.lib - a.lib || b.env - a.env || b.rod - a.rod);
    return [...named, ...outros];
  }, [data?.daySummary.porAtendente]);

  const handleMouseMove = () => {
    setShowControls(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setShowControls(false), 3800);
  };

  if (!data) {
    return (
      <div className="relative flex h-screen w-screen flex-col items-center justify-center gap-6 bg-[#09090B]">
        <BrandAmbientBackground variant="tv" />
        <EntregoLogo variant="full" className="relative z-10 h-10" />
        <p className="relative z-10 font-mono text-xs tracking-widest text-zinc-500 uppercase">
          {error ? `Reconectando · ${error}` : 'Inicializando telemetria ao vivo…'}
        </p>
      </div>
    );
  }

  const { daySummary, sevenDays, monthly, ifood, syncState } = data;
  const lastUpdateIso =
    syncState.last_webhook_at &&
    (!syncState.last_full_sync_at || syncState.last_webhook_at > syncState.last_full_sync_at)
      ? syncState.last_webhook_at
      : syncState.last_full_sync_at;

  const sparkEnv = sevenDays.serieDiaria.map((d) => d.env);
  const sparkRod = sevenDays.serieDiaria.map((d) => d.rod);
  const maxSevenDayVal = Math.max(
    1,
    ...sevenDays.serieDiaria.map((d) => Math.max(d.env, d.lib, d.rod))
  );
  const hasAnyAtendenteActivity = rankedAtendentes.some((a) => a.env > 0 || a.lib > 0);

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`relative flex h-screen w-screen flex-col overflow-hidden bg-[#09090B] select-none ${
        showControls ? 'cursor-default' : 'cursor-none'
      }`}
    >
      <BrandAmbientBackground variant="tv" />

      {/* Barra ultrafina de progresso do carrossel */}
      {carouselOn && (
        <div className="fixed inset-x-0 top-0 z-40 h-[2px] bg-white/[0.04]">
          <motion.div
            key={`progress-${slide}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: CAROUSEL_INTERVAL_MS / 1000, ease: 'linear' }}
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

      {/* Dock minimalista no hover */}
      <div
        className={`fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/[0.1] bg-[#111114]/95 px-3 py-1.5 text-xs text-zinc-300 shadow-2xl backdrop-blur-md transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <button
          onClick={() => setSlide((s) => (s === 0 ? 1 : 0))}
          className="flex items-center gap-1 rounded-full px-2.5 py-1 hover:bg-white/[0.07]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="font-mono text-[11px]">{slide === 0 ? '01/02 · Hoje' : '02/02 · Consolidado'}</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
        <div className="mx-1 h-3.5 w-px bg-white/[0.1]" />
        <button
          onClick={() => setCarouselOn((v) => !v)}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 hover:bg-white/[0.07]"
        >
          {carouselOn ? <Pause className="h-3.5 w-3.5 text-emerald-400" /> : <Play className="h-3.5 w-3.5 text-zinc-400" />}
          <span>{carouselOn ? 'Auto' : 'Fixo'}</span>
        </button>
        <button
          onClick={() => setSoundOn((v) => !v)}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 hover:bg-white/[0.07]"
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5 text-emerald-400" /> : <VolumeX className="h-3.5 w-3.5 text-zinc-500" />}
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
          href="/"
          className="flex items-center gap-1.5 rounded-full bg-[#0A66FF] px-3 py-1 font-medium text-white hover:brightness-110"
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          <span>Painel</span>
        </Link>
      </div>

      {/* HEADER EDITORIAL */}
      <header className="relative z-10 flex shrink-0 items-center justify-between border-b border-white/[0.07] px-[2.4vw] py-[1.5vh]">
        <div className="flex items-center gap-[1.4vw]">
          <EntregoLogo variant="full" className="h-[4vh] w-auto" />
          <div className="h-[3vh] w-px bg-white/[0.1]" />
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-[2.1vh] font-semibold tracking-tight text-white">
                Controle de Liberação
              </h1>
              <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[1.2vh] text-zinc-400">
                {slide === 0 ? '01 · HOJE' : '02 · CONSOLIDADO'}
              </span>
            </div>
            <p className="text-[1.3vh] tracking-wide text-zinc-500">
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
            className="px-3 py-1.5 text-[1.3vh]"
          />
          <div className="text-right">
            <div className="font-mono text-[3.7vh] font-semibold leading-none tracking-tight tabular-nums text-white">
              {clock.hm}
              <span className="text-[2.1vh] text-zinc-500">:{clock.sec}</span>
            </div>
            <div className="mt-[0.3vh] text-[1.3vh] capitalize text-zinc-500">{clock.data}</div>
          </div>
        </div>
      </header>

      {/* CONTEÚDO COM TRANSIÇÃO */}
      <div className="relative z-10 min-h-0 flex-1 px-[2.4vw] py-[1.8vh]">
        <AnimatePresence mode="wait">
          {slide === 0 ? (
            <motion.main
              key="slide-hoje"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid h-full grid-rows-[auto_1fr] gap-[1.8vh]"
            >
              {/* FAIXA DE 4 KPIs */}
              <section className="surface-card grid grid-cols-4 divide-x divide-white/[0.07] overflow-hidden rounded-2xl">
                {/* Enviados */}
                <div className="flex flex-col justify-between px-[1.8vw] py-[1.9vh]">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[1.4vh] font-medium uppercase tracking-[0.12em] text-zinc-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0A66FF]" />
                      Enviados
                    </span>
                    <Sparkline values={sparkEnv} color="#0A66FF" className="h-[3vh] w-[5.2vw]" />
                  </div>
                  <div className="mt-[0.6vh] font-mono text-[9.2vh] font-semibold leading-none tracking-tighter tabular-nums text-white">
                    <AnimatedNumber value={daySummary.totais.env} />
                  </div>
                  <div className="mt-[0.9vh] flex items-center justify-between">
                    <span className="text-[1.3vh] text-zinc-500">DT a enviar = hoje</span>
                    <DeltaCaption
                      atual={daySummary.totais.env}
                      ontem={daySummary.comparativoOntem?.env ?? 0}
                    />
                  </div>
                </div>

                {/* Liberados */}
                <div className="flex flex-col justify-between px-[1.8vw] py-[1.9vh]">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[1.4vh] font-medium uppercase tracking-[0.12em] text-zinc-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Liberados
                    </span>
                    <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[1.45vh] font-medium text-emerald-400">
                      {daySummary.totais.taxaLib}%
                    </span>
                  </div>
                  <div className="mt-[0.6vh] font-mono text-[9.2vh] font-semibold leading-none tracking-tighter tabular-nums text-white">
                    <AnimatedNumber value={daySummary.totais.lib} />
                  </div>
                  <div className="mt-[0.9vh] space-y-1.5">
                    <ConversionBar percent={daySummary.totais.taxaLib} color="#10B981" className="h-[0.5vh]" />
                    <div className="flex items-center justify-between">
                      <span className="text-[1.3vh] text-zinc-500">Taxa do dia</span>
                      <DeltaCaption
                        atual={daySummary.totais.lib}
                        ontem={daySummary.comparativoOntem?.lib ?? 0}
                      />
                    </div>
                  </div>
                </div>

                {/* Começou Ontem */}
                <div className="flex flex-col justify-between px-[1.8vw] py-[1.9vh]">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[1.4vh] font-medium uppercase tracking-[0.12em] text-zinc-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                      Começou Ontem
                    </span>
                    <Sparkline values={sparkRod} color="#71717A" className="h-[3vh] w-[5.2vw]" />
                  </div>
                  <div className="mt-[0.6vh] font-mono text-[9.2vh] font-semibold leading-none tracking-tighter tabular-nums text-white">
                    <AnimatedNumber value={daySummary.totais.rod} />
                  </div>
                  <div className="mt-[0.9vh] flex items-center justify-between">
                    <span className="text-[1.3vh] text-zinc-500">Rodou dia = ontem</span>
                    <DeltaCaption
                      atual={daySummary.totais.rod}
                      ontem={daySummary.comparativoOntem?.rod ?? 0}
                    />
                  </div>
                </div>

                {/* Aguardando Fila */}
                <div className="flex flex-col justify-between px-[1.8vw] py-[1.9vh]">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[1.4vh] font-medium uppercase tracking-[0.12em] text-zinc-400">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          daySummary.totais.aguardando > 0 ? 'bg-amber-400' : 'bg-emerald-500'
                        }`}
                      />
                      Aguardando Fila
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[1.25vh] ${
                        daySummary.totais.aguardando > 0
                          ? 'border border-amber-500/20 bg-amber-500/10 text-amber-300'
                          : 'border border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                      }`}
                    >
                      {daySummary.totais.aguardando > 0 ? 'Em fila' : 'Zerada'}
                    </span>
                  </div>
                  <div className="mt-[0.6vh] font-mono text-[9.2vh] font-semibold leading-none tracking-tighter tabular-nums text-white">
                    <AnimatedNumber value={daySummary.totais.aguardando} />
                  </div>
                  <div className="mt-[0.9vh] text-[1.3vh] text-zinc-500">
                    {daySummary.totais.aguardando === 0
                      ? 'Todos os enviados liberados'
                      : 'Pendentes nas etapas de fila'}
                  </div>
                </div>
              </section>

              {/* 3 PAINÉIS INFERIORES */}
              <section className="grid min-h-0 grid-cols-[1.12fr_1.03fr_0.85fr] gap-[1.3vw]">
                {/* Por Região */}
                <div className="surface-card flex min-h-0 flex-col rounded-2xl px-[1.5vw] py-[1.8vh]">
                  <div className="mb-[1.2vh] flex items-center justify-between">
                    <h2 className="text-[1.85vh] font-semibold tracking-tight text-white">
                      Por Região
                    </h2>
                    <span className="font-mono text-[1.2vh] uppercase tracking-wider text-zinc-500">
                      Hoje
                    </span>
                  </div>
                  <div className="min-h-0 flex-1">
                    <table className="h-full w-full border-collapse">
                      <thead>
                        <tr className="border-b border-white/[0.07] font-mono text-[1.2vh] uppercase tracking-wider text-zinc-500">
                          <th className="pb-[0.8vh] text-left font-medium">Região</th>
                          <th className="pb-[0.8vh] text-center font-medium">Env</th>
                          <th className="pb-[0.8vh] text-center font-medium">Lib</th>
                          <th className="pb-[0.8vh] text-center font-medium">Ontem</th>
                          <th className="w-[24%] pb-[0.8vh] text-right font-medium">Conv.</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05] tabular-nums">
                        {daySummary.porRegiao.map((r) => {
                          const pct = r.env > 0 ? Math.round((r.lib / r.env) * 100) : 0;
                          const active = r.env > 0 || r.lib > 0 || r.rod > 0;
                          return (
                            <tr key={r.rotulo} className="text-[1.8vh]">
                              <td
                                className={`truncate py-[0.25vh] font-medium ${
                                  active ? 'text-zinc-100' : 'text-zinc-500'
                                }`}
                              >
                                {r.rotulo}
                              </td>
                              <td
                                className={`text-center font-mono ${
                                  r.env ? 'font-semibold text-white' : 'text-zinc-700'
                                }`}
                              >
                                {r.env}
                              </td>
                              <td
                                className={`text-center font-mono ${
                                  r.lib ? 'font-semibold text-emerald-400' : 'text-zinc-700'
                                }`}
                              >
                                {r.lib}
                              </td>
                              <td
                                className={`text-center font-mono ${
                                  r.rod ? 'text-zinc-300' : 'text-zinc-700'
                                }`}
                              >
                                {r.rod}
                              </td>
                              <td className="pl-2 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <ConversionBar
                                    percent={pct}
                                    color={pct >= 70 ? '#10B981' : '#0A66FF'}
                                    className="w-[3.2vw]"
                                  />
                                  <span className="w-[3.4ch] font-mono text-[1.35vh] text-zinc-400">
                                    {r.env ? `${pct}%` : '—'}
                                  </span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                        <tr className="border-t border-white/[0.14] bg-white/[0.03] text-[1.9vh] font-semibold tabular-nums text-white">
                          <td className="pl-2">Total</td>
                          <td className="text-center font-mono">{daySummary.totais.env}</td>
                          <td className="text-center font-mono text-emerald-400">
                            {daySummary.totais.lib}
                          </td>
                          <td className="text-center font-mono text-zinc-300">
                            {daySummary.totais.rod}
                          </td>
                          <td className="pr-2 text-right font-mono text-[1.45vh] text-emerald-400">
                            {daySummary.totais.taxaLib}%
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Por Atendente (Ranking dinâmico) */}
                <div className="surface-card flex min-h-0 flex-col rounded-2xl px-[1.5vw] py-[1.8vh]">
                  <div className="mb-[1.2vh] flex items-center justify-between">
                    <h2 className="text-[1.85vh] font-semibold tracking-tight text-white">
                      Por Atendente
                    </h2>
                    <span className="font-mono text-[1.2vh] uppercase tracking-wider text-zinc-500">
                      Ranking do Dia
                    </span>
                  </div>
                  <div className="min-h-0 flex-1">
                    <table className="h-full w-full border-collapse">
                      <thead>
                        <tr className="border-b border-white/[0.07] font-mono text-[1.2vh] uppercase tracking-wider text-zinc-500">
                          <th className="pb-[0.8vh] text-left font-medium">Atendente</th>
                          <th className="pb-[0.8vh] text-center font-medium">Env</th>
                          <th className="pb-[0.8vh] text-center font-medium">Lib</th>
                          <th className="pb-[0.8vh] text-center font-medium">Ontem</th>
                          <th className="w-[24%] pb-[0.8vh] text-right font-medium">Conv.</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05] tabular-nums">
                        {rankedAtendentes.map((a, idx) => {
                          const pct = a.env > 0 ? Math.round((a.lib / a.env) * 100) : 0;
                          const isLeader = idx === 0 && hasAnyAtendenteActivity && a.rotulo !== 'Outros';
                          const isOutros = a.rotulo === 'Outros';
                          return (
                            <tr key={a.rotulo} className="text-[1.85vh]">
                              <td className="py-[0.35vh] font-medium text-zinc-200">
                                <span
                                  className={`mr-2.5 inline-flex h-[2.6vh] w-[2.6vh] items-center justify-center rounded-full border font-mono text-[1.15vh] font-semibold align-middle ${
                                    isLeader
                                      ? 'border-[#0A66FF]/50 bg-[#0A66FF]/20 text-[#60A5FA]'
                                      : 'border-white/[0.09] bg-white/[0.04] text-zinc-400'
                                  }`}
                                >
                                  {isOutros ? '·' : idx + 1}
                                </span>
                                <span className={isLeader ? 'text-white' : ''}>{a.rotulo}</span>
                              </td>
                              <td
                                className={`text-center font-mono ${
                                  a.env ? 'font-semibold text-white' : 'text-zinc-700'
                                }`}
                              >
                                {a.env}
                              </td>
                              <td
                                className={`text-center font-mono ${
                                  a.lib ? 'font-semibold text-emerald-400' : 'text-zinc-700'
                                }`}
                              >
                                {a.lib}
                              </td>
                              <td
                                className={`text-center font-mono ${
                                  a.rod ? 'text-zinc-300' : 'text-zinc-700'
                                }`}
                              >
                                {a.rod}
                              </td>
                              <td className="pl-2 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <ConversionBar
                                    percent={pct}
                                    color={pct >= 70 ? '#10B981' : '#0A66FF'}
                                    className="w-[3.4vw]"
                                  />
                                  <span className="w-[3.4ch] font-mono text-[1.35vh] text-zinc-400">
                                    {a.env ? `${pct}%` : '—'}
                                  </span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                        <tr className="border-t border-white/[0.14] bg-white/[0.03] text-[1.9vh] font-semibold tabular-nums text-white">
                          <td className="pl-2">Total</td>
                          <td className="text-center font-mono">{daySummary.totais.env}</td>
                          <td className="text-center font-mono text-emerald-400">
                            {daySummary.totais.lib}
                          </td>
                          <td className="text-center font-mono text-zinc-300">
                            {daySummary.totais.rod}
                          </td>
                          <td className="pr-2 text-right font-mono text-[1.45vh] text-emerald-400">
                            {daySummary.totais.taxaLib}%
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Fila Aguardando Liberação */}
                <div className="surface-card flex min-h-0 flex-col rounded-2xl px-[1.5vw] py-[1.8vh]">
                  <div className="mb-[1.2vh] flex items-center justify-between">
                    <h2 className="text-[1.85vh] font-semibold tracking-tight text-white">
                      Aguardando
                    </h2>
                    <div className="flex items-center gap-2.5">
                      {totalQueuePages > 1 && (
                        <div className="flex items-center gap-1">
                          {Array.from({ length: totalQueuePages }).map((_, idx) => (
                            <span
                              key={idx}
                              className={`h-1.5 rounded-full transition-all ${
                                idx === queuePage % totalQueuePages
                                  ? 'w-3.5 bg-[#0A66FF]'
                                  : 'w-1.5 bg-white/15'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                      <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[1.4vh] text-white">
                        {fila.length}
                      </span>
                    </div>
                  </div>

                  <div className="min-h-0 flex-1 overflow-hidden">
                    {fila.length === 0 ? (
                      <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                        <CheckCircle2 className="h-[3.8vh] w-[3.8vh] text-emerald-500/80" />
                        <div className="text-[1.9vh] font-medium text-zinc-200">Fila zerada</div>
                        <div className="text-[1.35vh] text-zinc-500">
                          Nenhum cadastro aguardando liberação
                        </div>
                      </div>
                    ) : (
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`queue-${queuePage}`}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.25 }}
                          className="flex flex-col divide-y divide-white/[0.06]"
                        >
                          {visibleQueue.map(({ item, rank }) => (
                            <div key={item.lead_id} className="flex items-start gap-2.5 py-[0.95vh]">
                              <span className="mt-[0.25vh] font-mono text-[1.25vh] text-zinc-600">
                                {String(rank).padStart(2, '0')}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-[1.75vh] font-medium text-zinc-100">
                                  {item.lead_name}
                                </div>
                                <div className="mt-[0.25vh] flex items-center justify-between gap-2 text-[1.3vh] text-zinc-500">
                                  <span className="truncate">
                                    {item.attendant} · {item.regiao}
                                  </span>
                                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[1.1vh] text-zinc-300">
                                    <span className={`h-1.5 w-1.5 rounded-full ${stageDotColor(item.etapa)}`} />
                                    {item.etapa}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      </AnimatePresence>
                    )}
                  </div>
                </div>
              </section>
            </motion.main>
          ) : (
            /* SLIDE 2 — CONSOLIDADO MENSAL, 7 DIAS & SITUAÇÃO IFOOD */
            <motion.main
              key="slide-consolidado"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid h-full grid-rows-[auto_1fr] gap-[1.8vh]"
            >
              {/* Consolidado Mensal */}
              <section className="surface-card grid grid-cols-3 divide-x divide-white/[0.07] overflow-hidden rounded-2xl">
                {[
                  {
                    label: 'Enviados no Mês',
                    dot: 'bg-[#0A66FF]',
                    atual: monthly.totais.env,
                    sub: `Média ${monthly.mediaDiaria.env}/dia`,
                    proj: monthly.projecao.env,
                  },
                  {
                    label: 'Liberados no Mês',
                    dot: 'bg-emerald-500',
                    atual: monthly.totais.lib,
                    sub: `${monthly.totais.taxaLib}% conversão`,
                    proj: monthly.projecao.lib,
                  },
                  {
                    label: 'Rodaram no Mês',
                    dot: 'bg-zinc-400',
                    atual: monthly.totais.rod,
                    sub: `Dia ${monthly.diasDecorridos} de ${monthly.diasNoMes}`,
                    proj: monthly.projecao.rod,
                  },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col justify-between px-[2vw] py-[2.1vh]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[1.4vh] font-medium uppercase tracking-[0.12em] text-zinc-400">
                        <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
                        {item.label}
                      </span>
                      <span className="font-mono text-[1.35vh] text-zinc-500">{item.sub}</span>
                    </div>
                    <div className="mt-[0.7vh] font-mono text-[8.4vh] font-semibold leading-none tracking-tighter tabular-nums text-white">
                      <AnimatedNumber value={item.atual} />
                    </div>
                    <div className="mt-[1.1vh] flex items-center justify-between border-t border-white/[0.06] pt-[0.9vh] text-[1.4vh] text-zinc-500">
                      <span>Projeção de fechamento</span>
                      <span className="font-mono font-semibold text-zinc-200 tabular-nums">
                        {item.proj}
                      </span>
                    </div>
                  </div>
                ))}
              </section>

              {/* Evolução 7 Dias + Situação iFood */}
              <section className="grid min-h-0 grid-cols-[1.25fr_0.75fr] gap-[1.3vw]">
                {/* Evolução 7 Dias com linhas de guia */}
                <div className="surface-card flex min-h-0 flex-col rounded-2xl px-[1.8vw] py-[2vh]">
                  <div className="mb-[1.6vh] flex items-center justify-between">
                    <div>
                      <h2 className="text-[2vh] font-semibold tracking-tight text-white">
                        Últimos 7 Dias
                      </h2>
                      <p className="mt-0.5 font-mono text-[1.35vh] text-zinc-500">
                        {sevenDays.totais.env} enviados · {sevenDays.totais.lib} liberados ({sevenDays.totais.taxaLib}%) · {sevenDays.totais.rod} rodou
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-[1.3vh] text-zinc-400">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-sm bg-[#0A66FF]" /> Enviados
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-sm bg-emerald-500" /> Liberados
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-sm bg-zinc-600" /> Rodou
                      </span>
                    </div>
                  </div>

                  <div className="relative flex min-h-0 flex-1 flex-col justify-end pt-[1.5vh]">
                    {/* Linhas de guia horizontais ultrafinas */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-[5.2vh] top-[2vh] flex flex-col justify-between">
                      <div className="border-t border-dashed border-white/[0.05]" />
                      <div className="border-t border-dashed border-white/[0.05]" />
                      <div className="border-t border-dashed border-white/[0.05]" />
                      <div className="border-t border-white/[0.1]" />
                    </div>

                    <div className="relative z-10 grid h-full grid-cols-7 items-end gap-[1.2vw]">
                      {sevenDays.serieDiaria.map((d) => {
                        const isToday = d.date === data.hoje;
                        const dayRate = d.env > 0 ? Math.round((d.lib / d.env) * 100) : 0;
                        return (
                          <div key={d.date} className="flex h-full flex-col items-center justify-end gap-[0.8vh]">
                            <div className="flex h-full w-full items-end justify-center gap-[0.3vw]">
                              {[
                                { val: d.env, cor: '#0A66FF' },
                                { val: d.lib, cor: '#10B981' },
                                { val: d.rod, cor: '#52525B' },
                              ].map((bar, idx) => (
                                <div
                                  key={idx}
                                  className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                                >
                                  <span className="font-mono text-[1.3vh] tabular-nums text-zinc-400">
                                    {bar.val > 0 ? bar.val : ''}
                                  </span>
                                  <div
                                    className="w-full rounded-t-sm transition-all duration-700"
                                    style={{
                                      height: `${Math.max(bar.val > 0 ? 5 : 1, (bar.val / maxSevenDayVal) * 82)}%`,
                                      backgroundColor: bar.cor,
                                      opacity: bar.val > 0 ? 1 : 0.16,
                                    }}
                                  />
                                </div>
                              ))}
                            </div>
                            <div className="text-center leading-tight">
                              <div
                                className={`font-mono text-[1.4vh] font-medium ${
                                  isToday ? 'text-[#0A66FF]' : 'text-zinc-400'
                                }`}
                              >
                                {isToday ? 'HOJE' : d.label}
                              </div>
                              <div className="font-mono text-[1.15vh] text-zinc-600">
                                {d.env > 0 ? `${dayRate}%` : '—'}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Situação iFood 14d */}
                <div className="surface-card flex min-h-0 flex-col rounded-2xl px-[1.8vw] py-[2vh]">
                  <div className="mb-[1.6vh] flex items-center justify-between">
                    <div>
                      <h2 className="text-[2vh] font-semibold tracking-tight text-white">
                        Situação iFood
                      </h2>
                      <p className="mt-0.5 text-[1.35vh] text-zinc-500">Últimos {ifood.days} dias</p>
                    </div>
                    <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-[1.55vh] font-medium text-white">
                      {ifood.total}
                    </span>
                  </div>

                  <div className="flex min-h-0 flex-1 flex-col justify-between py-[0.5vh]">
                    {ifood.porCategoria.map((c) => (
                      <div key={c.categoria} className="space-y-[0.55vh]">
                        <div className="flex items-center justify-between text-[1.6vh]">
                          <span className="text-zinc-300">{c.categoria}</span>
                          <span className="font-mono tabular-nums text-white">
                            {c.count}{' '}
                            <span className="text-[1.3vh] text-zinc-500">({c.pct}%)</span>
                          </span>
                        </div>
                        <ConversionBar
                          percent={Math.max(c.count > 0 ? 2 : 0, c.pct)}
                          color={c.cor}
                          className="h-[0.65vh]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </motion.main>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
