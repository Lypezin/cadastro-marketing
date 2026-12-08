'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Pause,
  Play,
  RefreshCw,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { isBusinessHoursSP } from '@/lib/domain';
import { getSupabaseBrowserClient } from '@/lib/supabase-client';
import type { DashboardTVPayload } from '@/lib/types';

function playCelebrationChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.09;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  } catch {
    // browser autoplay policy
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

export default function TVPage() {
  const [data, setData] = useState<DashboardTVPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Relógio de Brasília
  const [clock, setClock] = useState({ hora: '--:--:--', data: '' });

  // Carrossel & controles discretos
  const [slide, setSlide] = useState<0 | 1>(0);
  const [carouselOn, setCarouselOn] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [queuePage, setQueuePage] = useState(0);

  // Celebração quando entra nova liberação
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
        setCelebrating(`+${diff} ${diff === 1 ? 'novo cadastro liberado!' : 'novos cadastros liberados!'}`);
        if (soundOn) playCelebrationChime();
        setTimeout(() => setCelebrating(null), 6000);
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

  // Relógio ao vivo
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock({
        hora: now.toLocaleTimeString('pt-BR', {
          timeZone: 'America/Sao_Paulo',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
        data: now.toLocaleDateString('pt-BR', {
          timeZone: 'America/Sao_Paulo',
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Carga inicial + Supabase Realtime (zero flood: assina sync_state, daily_costs e monthly_goals)
  useEffect(() => {
    fetchTV();

    const sb = getSupabaseBrowserClient();
    const channel = sb
      .channel('tv-live-updates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sync_state' },
        () => {
          fetchTV();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'daily_costs' },
        () => {
          fetchTV();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'monthly_goals' },
        () => {
          fetchTV();
        }
      )
      .subscribe((status) => {
        setRealtimeConnected(status === 'SUBSCRIBED');
      });

    // Polling leve de segurança (a cada 90s) caso WebSocket oscile
    const pollId = setInterval(() => {
      if (!document.hidden) fetchTV();
    }, 90000);

    return () => {
      clearInterval(pollId);
      sb.removeChannel(channel);
    };
  }, [fetchTV]);

  // Auto-sync silencioso em horário comercial se last_full_sync_at > 3 min (lock no Postgres impede duplicidade)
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

  // Carrossel suave entre Slide 1 (Hoje ao Vivo) e Slide 2 (7 Dias + Meta Mensal + iFood)
  useEffect(() => {
    if (!carouselOn) return;
    const id = setInterval(() => {
      setSlide((s) => (s === 0 ? 1 : 0));
    }, 28000);
    return () => clearInterval(id);
  }, [carouselOn]);

  // Auto-paginação da fila "Aguardando liberação" a cada 8s
  const fila = useMemo(() => data?.daySummary.filaAguardando ?? [], [data]);
  const ITEMS_PER_PAGE = 7;
  const totalQueuePages = Math.max(1, Math.ceil(fila.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (totalQueuePages <= 1) {
      setQueuePage(0);
      return;
    }
    const id = setInterval(() => {
      setQueuePage((p) => (p + 1) % totalQueuePages);
    }, 8000);
    return () => clearInterval(id);
  }, [totalQueuePages]);

  const visibleQueue = useMemo(() => {
    const start = (queuePage % totalQueuePages) * ITEMS_PER_PAGE;
    return fila.slice(start, start + ITEMS_PER_PAGE);
  }, [fila, queuePage, totalQueuePages]);

  // Mostrar controles e cursor apenas quando mover o mouse
  const handleMouseMove = () => {
    setShowControls(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setShowControls(false), 4000);
  };

  if (!data) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-[#060B1A] text-[#8FA3CF]">
        <BrandLogo className="h-16 w-16" />
        <p className="font-display text-2xl font-semibold text-white">
          {error ? `Erro ao conectar: ${error}` : 'Conectando ao painel em tempo real…'}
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

  const maxSevenDayVal = Math.max(
    1,
    ...sevenDays.serieDiaria.map((d) => Math.max(d.env, d.lib, d.rod))
  );

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`relative flex h-screen w-screen flex-col overflow-hidden select-none ${
        showControls ? 'cursor-default' : 'cursor-none'
      }`}
    >
      {/* Banner discreto de celebração ao vivo */}
      {celebrating && (
        <div className="pointer-events-none fixed left-1/2 top-[2vh] z-40 -translate-x-1/2 animate-bounce rounded-full border border-[#2EE59D]/50 bg-[#0D2B24]/95 px-6 py-2.5 text-[2vh] font-bold text-[#2EE59D] shadow-[0_0_40px_rgba(46,229,157,0.4)]">
          ✦ {celebrating}
        </div>
      )}

      {/* Barra flutuante de controle (aparece ao mover o mouse) */}
      <div
        className={`fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#0A1228]/95 px-4 py-2 text-xs text-slate-200 shadow-2xl backdrop-blur-md transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <button
          onClick={() => setSlide((s) => (s === 0 ? 1 : 0))}
          className="flex items-center gap-1 rounded-full px-2.5 py-1.5 hover:bg-white/10"
          title="Alternar tela"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>{slide === 0 ? 'Tela 1/2 · Hoje' : 'Tela 2/2 · 7d & Metas'}</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
        <div className="h-4 w-px bg-white/15" />
        <button
          onClick={() => setCarouselOn((v) => !v)}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 hover:bg-white/10"
        >
          {carouselOn ? <Pause className="h-3.5 w-3.5 text-[#2EE59D]" /> : <Play className="h-3.5 w-3.5 text-amber-400" />}
          <span>{carouselOn ? 'Carrossel ON' : 'Fixo'}</span>
        </button>
        <button
          onClick={() => setSoundOn((v) => !v)}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 hover:bg-white/10"
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5 text-[#2EE59D]" /> : <VolumeX className="h-3.5 w-3.5 text-slate-400" />}
          <span>{soundOn ? 'Som ON' : 'Som OFF'}</span>
        </button>
        <button
          onClick={() => triggerSync(true)}
          disabled={syncing}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin text-[#5B9BFF]' : ''}`} />
          <span>Sincronizar</span>
        </button>
        <div className="h-4 w-px bg-white/15" />
        <Link
          href="/"
          className="flex items-center gap-1.5 rounded-full bg-[#2B68E8]/30 px-3 py-1.5 font-medium text-white hover:bg-[#2B68E8]/50"
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          <span>Painel Gerencial</span>
        </Link>
      </div>

      {/* HEADER */}
      <header className="flex shrink-0 items-center justify-between px-[2.4vw] pb-[1.2vh] pt-[1.8vh]">
        <div className="flex items-center gap-[1.2vw]">
          <BrandLogo className="h-[7.2vh] w-[7.2vh]" />
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-[3.8vh] font-bold leading-none tracking-tight text-white">
                Controle de Liberação
              </h1>
              <span className="rounded-full border border-[#5B9BFF]/35 bg-[#2B68E8]/20 px-3 py-0.5 text-[1.45vh] font-semibold uppercase tracking-widest text-[#9EC2FF]">
                {slide === 0 ? 'Ao Vivo · Hoje' : 'Ritmo 7 Dias & Meta'}
              </span>
            </div>
            <p className="mt-[0.5vh] text-[1.6vh] font-medium uppercase tracking-[0.18em] text-[#8FA3CF]">
              Marketing · Entrego Itaim · GO Itaim
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="font-display text-[5vh] font-bold leading-none tabular-nums text-white">
            {clock.hora}
          </div>
          <div className="mt-[0.3vh] text-[1.65vh] capitalize text-[#8FA3CF]">{clock.data}</div>
          <div className="mt-[0.5vh] inline-flex items-center gap-2 text-[1.4vh] text-[#8FA3CF]">
            {realtimeConnected && !error ? (
              <Wifi className="h-[1.6vh] w-[1.6vh] text-[#2EE59D]" />
            ) : (
              <WifiOff className="h-[1.6vh] w-[1.6vh] text-[#FF6B6B]" />
            )}
            <span
              className={`h-[1vh] w-[1vh] rounded-full ${
                error
                  ? 'bg-[#FF6B6B] shadow-[0_0_10px_#FF6B6B]'
                  : syncState.in_progress || syncing
                    ? 'animate-ping bg-[#5B9BFF]'
                    : 'bg-[#2EE59D] shadow-[0_0_10px_#2EE59D]'
              }`}
            />
            <span>
              {error
                ? 'Reconectando…'
                : syncState.in_progress || syncing
                  ? 'Sincronizando DataCrazy…'
                  : `Tempo Real · atualizado ${formatTimeSP(lastUpdateIso)}`}
            </span>
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      {slide === 0 ? (
        <main className="grid min-h-0 flex-1 grid-rows-[auto_1fr] gap-[1.8vh] px-[2.4vw] pb-[2vh]">
          {/* 4 KPIs GIGANTES */}
          <section className="grid grid-cols-4 gap-[1.3vw]">
            {/* Enviados */}
            <div className="glass-panel relative overflow-hidden rounded-[2vh] px-[1.8vw] py-[1.8vh]">
              <div className="absolute inset-y-0 left-0 w-[0.65vh] bg-[#FF9F43] shadow-[0_0_24px_#FF9F43]" />
              <div className="text-[1.65vh] font-semibold uppercase tracking-[0.16em] text-[#8FA3CF]">
                Cadastros Enviados
              </div>
              <div className="mt-[0.4vh] font-display text-[11vh] font-extrabold leading-none tabular-nums text-[#FF9F43] drop-shadow-[0_0_28px_rgba(255,159,67,0.35)]">
                {daySummary.totais.env}
              </div>
              <div className="mt-[0.4vh] text-[1.55vh] text-[#8FA3CF]">DT a enviar = hoje</div>
            </div>

            {/* Liberados */}
            <div
              className={`glass-panel relative overflow-hidden rounded-[2vh] px-[1.8vw] py-[1.8vh] ${
                celebrating ? 'celebrate-pulse border-[#2EE59D]/60' : ''
              }`}
            >
              <div className="absolute inset-y-0 left-0 w-[0.65vh] bg-[#2EE59D] shadow-[0_0_24px_#2EE59D]" />
              <div className="flex items-center justify-between">
                <span className="text-[1.65vh] font-semibold uppercase tracking-[0.16em] text-[#8FA3CF]">
                  Cadastros Liberados
                </span>
                <span className="rounded-full bg-[#2EE59D]/15 px-2.5 py-0.5 font-mono text-[1.6vh] font-bold text-[#2EE59D]">
                  {daySummary.totais.taxaLib}%
                </span>
              </div>
              <div className="mt-[0.4vh] font-display text-[11vh] font-extrabold leading-none tabular-nums text-[#2EE59D] drop-shadow-[0_0_28px_rgba(46,229,157,0.35)]">
                {daySummary.totais.lib}
              </div>
              <div className="mt-[0.6vh] h-[0.7vh] w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2EE59D] to-[#6EE7B7] transition-all duration-700"
                  style={{ width: `${Math.min(100, daySummary.totais.taxaLib)}%` }}
                />
              </div>
            </div>

            {/* Começou Ontem */}
            <div className="glass-panel relative overflow-hidden rounded-[2vh] px-[1.8vw] py-[1.8vh]">
              <div className="absolute inset-y-0 left-0 w-[0.65vh] bg-[#5B9BFF] shadow-[0_0_24px_#5B9BFF]" />
              <div className="text-[1.65vh] font-semibold uppercase tracking-[0.16em] text-[#8FA3CF]">
                Começou Ontem
              </div>
              <div className="mt-[0.4vh] font-display text-[11vh] font-extrabold leading-none tabular-nums text-[#5B9BFF] drop-shadow-[0_0_28px_rgba(91,155,255,0.35)]">
                {daySummary.totais.rod}
              </div>
              <div className="mt-[0.4vh] text-[1.55vh] text-[#8FA3CF]">Rodou dia = ontem</div>
            </div>

            {/* Aguardando Liberação */}
            <div className="glass-panel relative overflow-hidden rounded-[2vh] px-[1.8vw] py-[1.8vh]">
              <div
                className="absolute inset-y-0 left-0 w-[0.65vh]"
                style={{
                  background: daySummary.totais.aguardando > 0 ? '#FF6B6B' : '#2EE59D',
                  boxShadow:
                    daySummary.totais.aguardando > 0
                      ? '0 0 24px #FF6B6B'
                      : '0 0 24px #2EE59D',
                }}
              />
              <div className="text-[1.65vh] font-semibold uppercase tracking-[0.16em] text-[#8FA3CF]">
                Aguardando Fila
              </div>
              <div
                className={`mt-[0.4vh] font-display text-[11vh] font-extrabold leading-none tabular-nums ${
                  daySummary.totais.aguardando > 0 ? 'text-[#FF8585]' : 'text-[#2EE59D]'
                }`}
              >
                {daySummary.totais.aguardando}
              </div>
              <div className="mt-[0.4vh] text-[1.55vh] text-[#8FA3CF]">
                {daySummary.totais.aguardando === 0 ? 'Fila zerada ✓' : 'Em andamento hoje'}
              </div>
            </div>
          </section>

          {/* 3 PAINÉIS INFERIORES */}
          <section className="grid min-h-0 grid-cols-[1.12fr_1.03fr_0.85fr] gap-[1.3vw]">
            {/* Por Região */}
            <div className="glass-panel flex min-h-0 flex-col overflow-hidden rounded-[2vh] px-[1.4vw] py-[1.6vh]">
              <h2 className="mb-[1vh] flex items-center justify-between font-display text-[2.3vh] font-bold text-white">
                <span>Por Região</span>
                <span className="text-[1.45vh] font-normal text-[#8FA3CF]">Hoje</span>
              </h2>
              <div className="min-h-0 flex-1">
                <table className="h-full w-full border-collapse">
                  <thead>
                    <tr className="text-[1.35vh] uppercase tracking-[0.12em] text-[#8FA3CF]">
                      <th className="pb-[0.8vh] text-left font-semibold">Região</th>
                      <th className="pb-[0.8vh] text-center font-semibold">Env</th>
                      <th className="pb-[0.8vh] text-center font-semibold">Lib</th>
                      <th className="pb-[0.8vh] text-center font-semibold">Ontem</th>
                      <th className="pb-[0.8vh] text-right font-semibold">Conv.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daySummary.porRegiao.map((r) => {
                      const pct = r.env > 0 ? Math.round((r.lib / r.env) * 100) : 0;
                      return (
                        <tr
                          key={r.rotulo}
                          className="border-t border-white/[0.07] text-[2vh] tabular-nums"
                        >
                          <td className="truncate py-[0.3vh] font-semibold text-slate-100">
                            {r.rotulo}
                          </td>
                          <td
                            className={`text-center font-bold ${
                              r.env ? 'text-[#FF9F43]' : 'text-slate-600'
                            }`}
                          >
                            {r.env}
                          </td>
                          <td
                            className={`text-center font-bold ${
                              r.lib ? 'text-[#2EE59D]' : 'text-slate-600'
                            }`}
                          >
                            {r.lib}
                          </td>
                          <td
                            className={`text-center font-bold ${
                              r.rod ? 'text-[#5B9BFF]' : 'text-slate-600'
                            }`}
                          >
                            {r.rod}
                          </td>
                          <td className="text-right font-mono text-[1.6vh] text-[#8FA3CF]">
                            {r.env ? `${pct}%` : '—'}
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="border-t-2 border-[#5B9BFF]/45 bg-[#2B68E8]/15 text-[2.1vh] font-extrabold tabular-nums text-white">
                      <td className="pl-2">TOTAL</td>
                      <td className="text-center text-[#FF9F43]">{daySummary.totais.env}</td>
                      <td className="text-center text-[#2EE59D]">{daySummary.totais.lib}</td>
                      <td className="text-center text-[#5B9BFF]">{daySummary.totais.rod}</td>
                      <td className="pr-2 text-right font-mono text-[1.7vh] text-[#2EE59D]">
                        {daySummary.totais.taxaLib}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Por Atendente */}
            <div className="glass-panel flex min-h-0 flex-col overflow-hidden rounded-[2vh] px-[1.4vw] py-[1.6vh]">
              <h2 className="mb-[1vh] flex items-center justify-between font-display text-[2.3vh] font-bold text-white">
                <span>Por Atendente</span>
                <span className="text-[1.45vh] font-normal text-[#8FA3CF]">Ranking do Dia</span>
              </h2>
              <div className="min-h-0 flex-1">
                <table className="h-full w-full border-collapse">
                  <thead>
                    <tr className="text-[1.35vh] uppercase tracking-[0.12em] text-[#8FA3CF]">
                      <th className="pb-[0.8vh] text-left font-semibold">Atendente</th>
                      <th className="pb-[0.8vh] text-center font-semibold">Env</th>
                      <th className="pb-[0.8vh] text-center font-semibold">Lib</th>
                      <th className="pb-[0.8vh] text-center font-semibold">Ontem</th>
                      <th className="pb-[0.8vh] text-right font-semibold">Conv.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daySummary.porAtendente.map((a) => {
                      const pct = a.env > 0 ? Math.round((a.lib / a.env) * 100) : 0;
                      return (
                        <tr
                          key={a.rotulo}
                          className="border-t border-white/[0.07] text-[2.1vh] tabular-nums"
                        >
                          <td className="py-[0.4vh] font-semibold text-slate-100">
                            <span
                              className="mr-2.5 inline-block h-[1.4vh] w-[1.4vh] rounded-full align-middle"
                              style={{ backgroundColor: a.cor }}
                            />
                            {a.rotulo}
                          </td>
                          <td
                            className={`text-center font-bold ${
                              a.env ? 'text-[#FF9F43]' : 'text-slate-600'
                            }`}
                          >
                            {a.env}
                          </td>
                          <td
                            className={`text-center font-bold ${
                              a.lib ? 'text-[#2EE59D]' : 'text-slate-600'
                            }`}
                          >
                            {a.lib}
                          </td>
                          <td
                            className={`text-center font-bold ${
                              a.rod ? 'text-[#5B9BFF]' : 'text-slate-600'
                            }`}
                          >
                            {a.rod}
                          </td>
                          <td className="text-right font-mono text-[1.6vh] text-[#8FA3CF]">
                            {a.env ? `${pct}%` : '—'}
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="border-t-2 border-[#5B9BFF]/45 bg-[#2B68E8]/15 text-[2.1vh] font-extrabold tabular-nums text-white">
                      <td className="pl-2">TOTAL</td>
                      <td className="text-center text-[#FF9F43]">{daySummary.totais.env}</td>
                      <td className="text-center text-[#2EE59D]">{daySummary.totais.lib}</td>
                      <td className="text-center text-[#5B9BFF]">{daySummary.totais.rod}</td>
                      <td className="pr-2 text-right font-mono text-[1.7vh] text-[#2EE59D]">
                        {daySummary.totais.taxaLib}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Fila Aguardando Liberação */}
            <div className="glass-panel flex min-h-0 flex-col overflow-hidden rounded-[2vh] px-[1.4vw] py-[1.6vh]">
              <h2 className="mb-[1vh] flex items-center justify-between font-display text-[2.3vh] font-bold text-white">
                <span>Aguardando</span>
                <div className="flex items-center gap-2">
                  {totalQueuePages > 1 && (
                    <span className="font-mono text-[1.4vh] text-[#8FA3CF]">
                      {(queuePage % totalQueuePages) + 1}/{totalQueuePages}
                    </span>
                  )}
                  <span className="rounded-full border border-[#5B9BFF]/50 bg-[#2B68E8]/35 px-2.5 py-0.5 font-mono text-[1.65vh] text-white">
                    {fila.length}
                  </span>
                </div>
              </h2>

              <div className="flex min-h-0 flex-1 flex-col justify-start overflow-hidden">
                {fila.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                    <Activity className="h-[5vh] w-[5vh] text-[#2EE59D]" />
                    <div className="font-display text-[2.5vh] font-bold text-[#2EE59D]">
                      Tudo liberado!
                    </div>
                    <div className="text-[1.6vh] text-[#8FA3CF]">
                      Nenhum cadastro pendente na fila de hoje
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col divide-y divide-white/[0.07]">
                    {visibleQueue.map((item) => (
                      <div key={item.lead_id} className="py-[0.9vh]">
                        <div className="truncate text-[1.95vh] font-semibold text-white">
                          {item.lead_name}
                        </div>
                        <div className="mt-[0.2vh] flex items-center justify-between gap-2 text-[1.45vh] text-[#8FA3CF]">
                          <span className="truncate">
                            {item.attendant} · {item.regiao}
                          </span>
                          <span className="shrink-0 rounded-md bg-white/[0.08] px-2 py-0.5 text-[1.25vh] font-medium text-[#9EC2FF]">
                            {item.etapa}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* SLIDE 2 — RITMO 7 DIAS + META MENSAL + FUNIL IFOOD */
        <main className="grid min-h-0 flex-1 grid-rows-[auto_1fr] gap-[1.8vh] px-[2.4vw] pb-[2vh]">
          {/* Progresso da Meta do Mês */}
          <section className="grid grid-cols-3 gap-[1.3vw]">
            {[
              {
                label: 'Enviados no Mês',
                atual: monthly.totais.env,
                meta: monthly.meta.meta_env,
                proj: monthly.projecao.env,
                cor: '#FF9F43',
              },
              {
                label: 'Liberados no Mês',
                atual: monthly.totais.lib,
                meta: monthly.meta.meta_lib,
                proj: monthly.projecao.lib,
                cor: '#2EE59D',
              },
              {
                label: 'Rodaram no Mês',
                atual: monthly.totais.rod,
                meta: monthly.meta.meta_rod,
                proj: monthly.projecao.rod,
                cor: '#5B9BFF',
              },
            ].map((item) => {
              const pct = item.meta > 0 ? Math.min(100, Math.round((item.atual / item.meta) * 100)) : 0;
              return (
                <div
                  key={item.label}
                  className="glass-panel relative overflow-hidden rounded-[2vh] px-[1.8vw] py-[2vh]"
                >
                  <div
                    className="absolute inset-y-0 left-0 w-[0.65vh]"
                    style={{ backgroundColor: item.cor, boxShadow: `0 0 24px ${item.cor}` }}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[1.6vh] font-semibold uppercase tracking-[0.15em] text-[#8FA3CF]">
                      {item.label}
                    </span>
                    <span className="font-mono text-[1.7vh] font-bold" style={{ color: item.cor }}>
                      {item.meta > 0 ? `${pct}% da meta` : `Dia ${monthly.diasDecorridos}/${monthly.diasNoMes}`}
                    </span>
                  </div>
                  <div className="mt-[0.6vh] flex items-baseline gap-3">
                    <span
                      className="font-display text-[8vh] font-extrabold leading-none tabular-nums"
                      style={{ color: item.cor }}
                    >
                      {item.atual}
                    </span>
                    {item.meta > 0 && (
                      <span className="font-mono text-[2.2vh] text-[#8FA3CF]">/ {item.meta}</span>
                    )}
                  </div>
                  <div className="mt-[1vh] h-[0.9vh] w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${item.meta > 0 ? pct : Math.round((monthly.diasDecorridos / monthly.diasNoMes) * 100)}%`,
                        backgroundColor: item.cor,
                      }}
                    />
                  </div>
                  <div className="mt-[0.8vh] text-[1.5vh] text-[#8FA3CF]">
                    Projeção do mês: <strong className="text-white tabular-nums">{item.proj}</strong>
                  </div>
                </div>
              );
            })}
          </section>

          {/* 7 Dias (gráfico limpo) + Situação iFood (14 dias) */}
          <section className="grid min-h-0 grid-cols-[1.25fr_0.75fr] gap-[1.3vw]">
            {/* Gráfico 7 dias */}
            <div className="glass-panel flex min-h-0 flex-col rounded-[2vh] px-[1.8vw] py-[2vh]">
              <div className="mb-[1.6vh] flex items-center justify-between">
                <div>
                  <h2 className="font-display text-[2.5vh] font-bold text-white">
                    Evolução · Últimos 7 Dias
                  </h2>
                  <p className="text-[1.5vh] text-[#8FA3CF]">
                    Totais: <strong className="text-[#FF9F43]">{sevenDays.totais.env}</strong> enviados ·{' '}
                    <strong className="text-[#2EE59D]">{sevenDays.totais.lib}</strong> liberados ·{' '}
                    <strong className="text-[#5B9BFF]">{sevenDays.totais.rod}</strong> rodou
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[1.45vh] text-[#8FA3CF]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FF9F43]" /> Enviados
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#2EE59D]" /> Liberados
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#5B9BFF]" /> Rodou
                  </span>
                </div>
              </div>

              <div className="grid min-h-0 flex-1 grid-cols-7 items-end gap-[1.2vw] pt-[2vh]">
                {sevenDays.serieDiaria.map((d) => (
                  <div key={d.date} className="flex h-full flex-col items-center justify-end gap-[1vh]">
                    <div className="flex h-full w-full items-end justify-center gap-[0.35vw]">
                      {[
                        { val: d.env, cor: '#FF9F43' },
                        { val: d.lib, cor: '#2EE59D' },
                        { val: d.rod, cor: '#5B9BFF' },
                      ].map((bar, idx) => (
                        <div
                          key={idx}
                          className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                        >
                          <span className="font-mono text-[1.45vh] font-bold tabular-nums text-slate-200">
                            {bar.val > 0 ? bar.val : ''}
                          </span>
                          <div
                            className="w-full rounded-t-md transition-all duration-700"
                            style={{
                              height: `${Math.max(bar.val > 0 ? 6 : 1, (bar.val / maxSevenDayVal) * 84)}%`,
                              backgroundColor: bar.cor,
                              opacity: bar.val > 0 ? 0.92 : 0.14,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <span className="font-mono text-[1.6vh] font-semibold text-[#8FA3CF]">
                      {d.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Funil Situação iFood 14 dias */}
            <div className="glass-panel flex min-h-0 flex-col rounded-[2vh] px-[1.8vw] py-[2vh]">
              <div className="mb-[1.6vh] flex items-center justify-between">
                <div>
                  <h2 className="font-display text-[2.5vh] font-bold text-white">
                    Situação iFood
                  </h2>
                  <p className="text-[1.5vh] text-[#8FA3CF]">Últimos {ifood.days} dias</p>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-[1.9vh] font-bold text-white">
                  {ifood.total} leads
                </span>
              </div>

              <div className="flex min-h-0 flex-1 flex-col justify-between py-[0.5vh]">
                {ifood.porCategoria.map((c) => (
                  <div key={c.categoria} className="space-y-[0.5vh]">
                    <div className="flex items-center justify-between text-[1.8vh]">
                      <span className="font-semibold text-slate-100">{c.categoria}</span>
                      <span className="font-mono font-bold tabular-nums text-white">
                        {c.count}{' '}
                        <span className="text-[1.45vh] font-normal text-[#8FA3CF]">
                          ({c.pct}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-[1.2vh] w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${Math.max(c.count > 0 ? 3 : 0, c.pct)}%`, backgroundColor: c.cor }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
