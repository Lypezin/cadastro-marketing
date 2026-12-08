'use client';

import React from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { addDaysISO, diffDaysISO } from '@/lib/domain';

export function DateRangePicker({
  todayIso,
  startDate,
  endDate,
  onChange,
}: {
  todayIso: string;
  startDate: string;
  endDate: string;
  onChange: (start: string, end: string) => void;
}) {
  const ontem = addDaysISO(todayIso, -1);
  const last7Start = addDaysISO(todayIso, -6);
  const last14Start = addDaysISO(todayIso, -13);
  const monthStart = `${todayIso.slice(0, 7)}-01`;
  const daysCount = diffDaysISO(startDate, endDate);
  const isSingle = startDate === endDate;

  const presets = [
    { label: 'Hoje', start: todayIso, end: todayIso },
    { label: 'Ontem', start: ontem, end: ontem },
    { label: '7 dias', start: last7Start, end: todayIso },
    { label: '14 dias', start: last14Start, end: todayIso },
    { label: 'Este mês', start: monthStart, end: todayIso },
  ];

  const shiftWindow = (dir: -1 | 1) => {
    const step = isSingle ? dir : dir * daysCount;
    const nextStart = addDaysISO(startDate, step);
    const nextEnd = addDaysISO(endDate, step);
    if (nextEnd > todayIso) {
      if (isSingle) return;
      onChange(addDaysISO(todayIso, -(daysCount - 1)), todayIso);
      return;
    }
    onChange(nextStart, nextEnd);
  };

  const handleStartChange = (val: string) => {
    if (!val) return;
    if (val > endDate) onChange(val, val);
    else onChange(val, endDate);
  };

  const handleEndChange = (val: string) => {
    if (!val) return;
    if (val < startDate) onChange(val, val);
    else onChange(startDate, val);
  };

  return (
    <div className="flex max-w-full flex-wrap items-center gap-2">
      {/* Seletor De -> Até com setas de navegação */}
      <div className="inline-flex max-w-full flex-wrap items-center rounded-lg border border-white/[0.08] bg-[#111114] p-0.5">
        <button
          type="button"
          onClick={() => shiftWindow(-1)}
          className="rounded-md p-1.5 text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
          title="Período anterior"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <div className="flex min-w-0 flex-wrap items-center gap-1.5 px-2 py-0.5">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
          <input
            type="date"
            value={startDate}
            max={todayIso}
            onChange={(e) => handleStartChange(e.target.value)}
            aria-label="Data inicial"
            className="min-w-0 bg-transparent font-mono text-xs text-white focus:outline-none"
          />
          <span className="font-mono text-[11px] text-zinc-600">→</span>
          <input
            type="date"
            value={endDate}
            max={todayIso}
            onChange={(e) => handleEndChange(e.target.value)}
            aria-label="Data final"
            className="min-w-0 bg-transparent font-mono text-xs text-white focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => shiftWindow(1)}
          disabled={endDate >= todayIso}
          className="rounded-md p-1.5 text-zinc-400 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
          title="Próximo período"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Badge com tamanho do intervalo */}
      <span className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 font-mono text-[11px] text-zinc-400">
        {isSingle ? 'Dia único' : `${daysCount} dias`}
      </span>

      {/* Presets de 1 clique */}
      <div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-white/[0.07] bg-[#111114]/80 p-0.5">
        {presets.map((p) => {
          const active = startDate === p.start && endDate === p.end;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => onChange(p.start, p.end)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-[#0A66FF] text-white'
                  : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
