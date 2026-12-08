'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Search, X } from 'lucide-react';
import { etapaNaFila, formatDateBR } from '@/lib/domain';
import type { PipelineLead } from '@/lib/types';

export interface DrilldownContext {
  title: string;
  subtitle: string;
  leads: PipelineLead[];
  startDate: string;
  endDate: string;
}

type FilterChip = 'todos' | 'enviados' | 'liberados' | 'aguardando' | 'rodou';

export function LeadDrilldownDrawer({
  context,
  onClose,
}: {
  context: DrilldownContext | null;
  onClose: () => void;
}) {
  const [chip, setChip] = useState<FilterChip>('todos');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setChip('todos');
    setQuery('');
  }, [context?.title, context?.subtitle]);

  useEffect(() => {
    if (!context) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [context, onClose]);

  const stats = useMemo(() => {
    if (!context) return { env: 0, lib: 0, aguardando: 0, rod: 0, taxa: 0 };
    const { leads, startDate, endDate } = context;
    let env = 0;
    let lib = 0;
    let aguardando = 0;
    let rod = 0;
    for (const l of leads) {
      const isEnv = !!l.dt_enviar && l.dt_enviar >= startDate && l.dt_enviar <= endDate;
      const isLib = !!l.liberado_dia && l.liberado_dia >= startDate && l.liberado_dia <= endDate;
      const isRod = !!l.rodou_dia && l.rodou_dia >= startDate && l.rodou_dia <= endDate;
      if (isEnv) env++;
      if (isLib) lib++;
      if (isRod) rod++;
      if (isEnv && !l.liberado_dia && etapaNaFila(l.etapa)) aguardando++;
    }
    return { env, lib, aguardando, rod, taxa: env > 0 ? Math.round((lib / env) * 100) : 0 };
  }, [context]);

  const filtered = useMemo(() => {
    if (!context) return [];
    const { leads, startDate, endDate } = context;
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      const isEnv = !!l.dt_enviar && l.dt_enviar >= startDate && l.dt_enviar <= endDate;
      const isLib = !!l.liberado_dia && l.liberado_dia >= startDate && l.liberado_dia <= endDate;
      const isRod = !!l.rodou_dia && l.rodou_dia >= startDate && l.rodou_dia <= endDate;
      const isAguard = isEnv && !l.liberado_dia && etapaNaFila(l.etapa);

      if (chip === 'enviados' && !isEnv) return false;
      if (chip === 'liberados' && !isLib) return false;
      if (chip === 'aguardando' && !isAguard) return false;
      if (chip === 'rodou' && !isRod) return false;

      if (q) {
        const hay = `${l.lead_name} ${l.phone} ${l.etapa} ${l.attendant} ${l.regiao}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [chip, context, query]);

  const copyPhone = async (id: string, phone: string) => {
    await navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const exportSegmentCsv = () => {
    if (!context) return;
    const header = ['Lead', 'Telefone', 'Atendente', 'Região', 'Etapa', 'DT Enviar', 'Liberado', 'Rodou', 'iFood'];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filtered.map((l) =>
      [l.lead_name, l.phone, l.attendant, l.regiao, l.etapa, l.dt_enviar ?? '', l.liberado_dia ?? '', l.rodou_dia ?? '', l.categoria_ifood]
        .map(esc)
        .join(';')
    );
    const blob = new Blob(['\uFEFF' + [header.map(esc).join(';'), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recorte-${context.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {context && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.32, 0.72, 0, 1] }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-white/[0.09] bg-[#0D0D10] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-white/[0.08] px-6 py-5">
              <div>
                <span className="inline-flex items-center rounded border border-[#0A66FF]/30 bg-[#0A66FF]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                  Inspetor de Segmento
                </span>
                <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-white">
                  {context.title}
                </h2>
                <p className="text-xs text-zinc-500">{context.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-1.5 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mini KPIs do recorte */}
            <div className="grid grid-cols-4 divide-x divide-white/[0.07] border-b border-white/[0.08] bg-[#111114]/70">
              <div className="px-4 py-3">
                <div className="font-mono text-[10px] uppercase text-zinc-500">Enviados</div>
                <div className="mt-0.5 font-mono text-lg font-semibold text-white">{stats.env}</div>
              </div>
              <div className="px-4 py-3">
                <div className="font-mono text-[10px] uppercase text-zinc-500">Liberados</div>
                <div className="mt-0.5 font-mono text-lg font-semibold text-emerald-400">
                  {stats.lib} <span className="text-xs text-zinc-500">({stats.taxa}%)</span>
                </div>
              </div>
              <div className="px-4 py-3">
                <div className="font-mono text-[10px] uppercase text-zinc-500">Aguardando</div>
                <div className="mt-0.5 font-mono text-lg font-semibold text-amber-300">{stats.aguardando}</div>
              </div>
              <div className="px-4 py-3">
                <div className="font-mono text-[10px] uppercase text-zinc-500">Total Recorte</div>
                <div className="mt-0.5 font-mono text-lg font-semibold text-zinc-200">{context.leads.length}</div>
              </div>
            </div>

            {/* Busca + Chips */}
            <div className="space-y-3 border-b border-white/[0.07] px-6 py-3.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filtrar leads deste recorte…"
                  className="w-full rounded-lg border border-white/[0.08] bg-[#09090B] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-zinc-600 focus:border-[#0A66FF] focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: 'todos', label: `Todos (${context.leads.length})` },
                    { key: 'enviados', label: `Enviados (${stats.env})` },
                    { key: 'liberados', label: `Liberados (${stats.lib})` },
                    { key: 'aguardando', label: `Aguardando (${stats.aguardando})` },
                    { key: 'rodou', label: `Rodou (${stats.rod})` },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setChip(c.key)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                      chip === c.key
                        ? 'bg-[#0A66FF] text-white'
                        : 'border border-white/[0.07] bg-white/[0.03] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Lista de Leads */}
            <div className="min-h-0 flex-1 divide-y divide-white/[0.05] overflow-y-auto px-6">
              {filtered.length === 0 ? (
                <div className="py-16 text-center text-xs text-zinc-500">
                  Nenhum lead encontrado com esse filtro.
                </div>
              ) : (
                filtered.slice(0, 150).map((l) => (
                  <div key={l.lead_id} className="py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-zinc-100">{l.lead_name}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-500">
                          <span>{l.attendant}</span>
                          <span>·</span>
                          <span>{l.regiao}</span>
                          {l.phone && (
                            <>
                              <span>·</span>
                              <button
                                type="button"
                                onClick={() => copyPhone(l.lead_id, l.phone)}
                                className="inline-flex items-center gap-1 font-mono text-zinc-400 hover:text-white"
                              >
                                <span>{l.phone}</span>
                                {copiedId === l.lead_id ? (
                                  <Check className="h-3 w-3 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3 w-3 opacity-60" />
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 rounded border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                        {l.etapa}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 font-mono text-[10px] text-zinc-500">
                      <span>Env: <strong className="text-zinc-300">{formatDateBR(l.dt_enviar)}</strong></span>
                      <span>Lib: <strong className="text-emerald-400">{formatDateBR(l.liberado_dia)}</strong></span>
                      <span>Rod: <strong className="text-zinc-300">{formatDateBR(l.rodou_dia)}</strong></span>
                      <span className="text-zinc-400">{l.categoria_ifood}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#111114] px-6 py-3.5">
              <span className="font-mono text-[11px] text-zinc-500">
                Exibindo {Math.min(filtered.length, 150)} de {filtered.length}
              </span>
              <button
                type="button"
                onClick={exportSegmentCsv}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
              >
                <Download className="h-3.5 w-3.5" />
                Exportar Recorte CSV
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
