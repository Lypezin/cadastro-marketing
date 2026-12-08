'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/cn';

function formatRelativeAge(iso: string | null | undefined, nowMs: number | null): string {
  if (!iso) return 'sem registro';
  if (nowMs === null) return 'sincronizado';
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return '—';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 45) return 'agora';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `há ${diffMin}m`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `há ${diffHours}h`;
  return `há ${Math.floor(diffHours / 24)}d`;
}

function formatClockSP(iso: string | null | undefined): string {
  if (!iso) return '--:--';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--';
  return d.toLocaleTimeString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Equalizador de sinal arquitetônico (3 micro-barras de precisão, zero animate-ping / IA slop)
 */
function TelemetryBars({
  state,
  className,
}: {
  state: 'live' | 'syncing' | 'error' | 'offline';
  className?: string;
}) {
  const color =
    state === 'error'
      ? 'bg-red-400'
      : state === 'syncing'
        ? 'bg-[#0A66FF]'
        : state === 'live'
          ? 'bg-emerald-400'
          : 'bg-zinc-600';

  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex h-3 items-end gap-[2px]', className)}
    >
      <span
        className={cn(
          'w-[2px] rounded-[1px] transition-all duration-300',
          color,
          state === 'syncing'
            ? 'telemetry-bar-1 h-full'
            : state === 'live'
              ? 'h-[55%]'
              : 'h-[35%]'
        )}
      />
      <span
        className={cn(
          'w-[2px] rounded-[1px] transition-all duration-300',
          color,
          state === 'syncing'
            ? 'telemetry-bar-2 h-full'
            : state === 'live'
              ? 'h-[100%]'
              : 'h-[35%]'
        )}
      />
      <span
        className={cn(
          'w-[2px] rounded-[1px] transition-all duration-300',
          color,
          state === 'syncing'
            ? 'telemetry-bar-3 h-full'
            : state === 'live'
              ? 'h-[72%]'
              : 'h-[35%]'
        )}
      />
    </span>
  );
}

export interface SyncTelemetryControlProps {
  variant: 'sidebar' | 'tv' | 'inline';
  connected: boolean;
  syncing?: boolean;
  error?: string | null;
  lastSyncIso?: string | null;
  lastWebhookIso?: string | null;
  totalLeads?: number;
  rateLimitRemaining?: number | null;
  onSync?: () => void;
  className?: string;
}

export function SyncTelemetryControl({
  variant,
  connected,
  syncing = false,
  error = null,
  lastSyncIso = null,
  lastWebhookIso = null,
  totalLeads,
  rateLimitRemaining,
  onSync,
  className,
}: SyncTelemetryControlProps) {
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [justSynced, setJustSynced] = useState(false);

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!syncing && lastSyncIso) {
      const age = Date.now() - new Date(lastSyncIso).getTime();
      if (age >= 0 && age < 8000) {
        setJustSynced(true);
        const t = setTimeout(() => setJustSynced(false), 3500);
        return () => clearTimeout(t);
      }
    }
  }, [syncing, lastSyncIso]);

  const effectiveIso =
    lastWebhookIso && (!lastSyncIso || lastWebhookIso > lastSyncIso)
      ? lastWebhookIso
      : lastSyncIso;

  const state: 'live' | 'syncing' | 'error' | 'offline' = error
    ? 'error'
    : syncing
      ? 'syncing'
      : connected
        ? 'live'
        : 'offline';

  // ================= VARIANT: TV BROADCAST READOUT =================
  if (variant === 'tv') {
    const statusLabel =
      state === 'error'
        ? 'RECONECTANDO'
        : state === 'syncing'
          ? 'SINCRONIZANDO'
          : state === 'live'
            ? 'LIVE STREAM'
            : 'STANDBY';

    return (
      <div
        className={cn(
          'relative overflow-hidden rounded-lg border border-white/[0.08] bg-[#101014]/95',
          className
        )}
      >
        <div className="flex items-center divide-x divide-white/[0.08] font-mono">
          <div className="flex items-center gap-2.5 px-3 py-1.5">
            {state === 'error' ? (
              <AlertTriangle className="h-[1.35vh] w-[1.35vh] text-red-400" />
            ) : (
              <TelemetryBars state={state} className="h-[1.4vh]" />
            )}
            <span
              className={cn(
                'text-[1.1vh] font-medium tracking-[0.14em]',
                state === 'syncing'
                  ? 'text-[#60A5FA]'
                  : state === 'error'
                    ? 'text-red-400'
                    : state === 'live'
                      ? 'text-zinc-200'
                      : 'text-zinc-500'
              )}
            >
              {statusLabel}
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 text-[1.15vh] tabular-nums text-zinc-400">
            <span className="text-zinc-600">SYNC</span>
            <span className="text-zinc-200">{formatClockSP(effectiveIso)}</span>
          </div>
        </div>
        {/* Trilho de progresso de 1.5px durante sincronização */}
        <div className="h-[2px] w-full bg-white/[0.03]">
          {state === 'syncing' && <div className="sync-rail-bar h-full w-2/5 bg-[#0A66FF]" />}
        </div>
      </div>
    );
  }

  // ================= VARIANT: INLINE ARCHITECTURAL READOUT =================
  if (variant === 'inline') {
    const label =
      state === 'error'
        ? 'Falha na conexão'
        : state === 'syncing'
          ? 'Sincronizando'
          : state === 'live'
            ? 'Realtime ativo'
            : 'Standby';

    return (
      <div
        className={cn(
          'relative inline-flex items-center divide-x divide-white/[0.08] overflow-hidden rounded-lg border border-white/[0.08] bg-[#101014] font-mono text-[11px]',
          className
        )}
      >
        <div className="flex items-center gap-2 px-2.5 py-1.5">
          <TelemetryBars state={state} />
          <span
            className={cn(
              'font-medium',
              state === 'syncing'
                ? 'text-[#60A5FA]'
                : state === 'error'
                  ? 'text-red-400'
                  : 'text-zinc-200'
            )}
          >
            {label}
          </span>
        </div>
        {effectiveIso && (
          <div className="px-2.5 py-1.5 tabular-nums text-zinc-400">
            {formatClockSP(effectiveIso)} · {formatRelativeAge(effectiveIso, nowMs)}
          </div>
        )}
        {state === 'syncing' && (
          <span className="sync-rail-bar pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] w-1/2 bg-[#0A66FF]" />
        )}
      </div>
    );
  }

  // ================= VARIANT: SIDEBAR TELEMETRY CONSOLE =================
  const titleText =
    state === 'error'
      ? 'Erro na última coleta'
      : state === 'syncing'
        ? 'Sincronizando CRM'
        : justSynced
          ? 'Base atualizada'
          : state === 'live'
            ? 'Realtime ativo'
            : 'Conectando stream';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#0F0F13] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]',
        className
      )}
    >
      {/* Trilho superior de 2px ativo apenas durante sync */}
      <div className="h-[2px] w-full overflow-hidden bg-white/[0.03]">
        {state === 'syncing' ? (
          <div className="sync-rail-bar h-full w-1/2 bg-gradient-to-r from-transparent via-[#0A66FF] to-transparent" />
        ) : state === 'live' ? (
          <div className="h-full w-full bg-gradient-to-r from-transparent via-emerald-500/25 to-transparent" />
        ) : null}
      </div>

      <div className="p-2.5">
        {/* Linha 1: Estado + relógio + expandir diagnóstico */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex w-full items-center justify-between gap-2 rounded-md px-1 py-0.5 text-left transition hover:bg-white/[0.03]"
        >
          <div className="flex min-w-0 items-center gap-2">
            {state === 'error' ? (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-400" />
            ) : justSynced && !syncing ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            ) : (
              <TelemetryBars state={state} />
            )}
            <div className="min-w-0">
              <div
                className={cn(
                  'truncate text-[11px] font-medium leading-tight',
                  state === 'syncing'
                    ? 'text-[#60A5FA]'
                    : state === 'error'
                      ? 'text-red-400'
                      : 'text-zinc-200'
                )}
              >
                {titleText}
              </div>
              <div className="mt-0.5 font-mono text-[10px] tabular-nums text-zinc-500">
                {formatClockSP(effectiveIso)} · {formatRelativeAge(effectiveIso, nowMs)}
              </div>
            </div>
          </div>
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 shrink-0 text-zinc-600 transition-transform duration-200',
              expanded && 'rotate-180 text-zinc-400'
            )}
          />
        </button>

        {/* Diagnóstico expansível (estilo Linear / Vercel) */}
        {expanded && (
          <div className="mt-2 space-y-1.5 border-t border-white/[0.06] px-1 pt-2 font-mono text-[10px] text-zinc-500">
            <div className="flex items-center justify-between">
              <span>WebSocket</span>
              <span className={connected ? 'text-emerald-400' : 'text-zinc-400'}>
                {connected ? 'SUBSCRIBED' : 'RECONNECT'}
              </span>
            </div>
            {typeof totalLeads === 'number' && (
              <div className="flex items-center justify-between">
                <span>Base em cache</span>
                <span className="tabular-nums text-zinc-300">
                  {totalLeads.toLocaleString('pt-BR')} leads
                </span>
              </div>
            )}
            {rateLimitRemaining != null && (
              <div className="flex items-center justify-between">
                <span>Quota API</span>
                <span className="tabular-nums text-zinc-300">{rateLimitRemaining}/60 req</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span>Último webhook</span>
              <span className="tabular-nums text-zinc-300">
                {lastWebhookIso ? formatClockSP(lastWebhookIso) : 'aguardando'}
              </span>
            </div>
          </div>
        )}

        {/* Botão integrado de atualização sob demanda */}
        {onSync && (
          <button
            type="button"
            onClick={onSync}
            disabled={syncing}
            className={cn(
              'mt-2 flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition',
              syncing
                ? 'border-[#0A66FF]/30 bg-[#0A66FF]/10 text-[#60A5FA]'
                : 'border-white/[0.07] bg-[#16161B] text-zinc-300 hover:border-white/[0.15] hover:bg-[#1B1B22] hover:text-white'
            )}
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <RefreshCw
                className={cn(
                  'h-3 w-3 shrink-0 transition-transform duration-500',
                  syncing ? 'animate-spin text-[#0A66FF]' : 'text-zinc-400'
                )}
              />
              <span className="truncate">{syncing ? 'Sincronizando…' : 'Atualizar CRM'}</span>
            </span>
            <span className="shrink-0 font-mono text-[10px] text-zinc-600">
              {syncing ? 'BUSY' : 'SYNC'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
