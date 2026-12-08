'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  CalendarRange,
  Command,
  Database,
  ExternalLink,
  Gauge,
  LayoutGrid,
  Plug,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Tv,
  Utensils,
} from 'lucide-react';
import { EntregoLogo } from '@/components/ui/EntregoLogo';
import { SyncTelemetryControl } from '@/components/ui/SyncTelemetryControl';
import { cn } from '@/lib/cn';

export type AdminSection =
  | 'geral'
  | 'performance'
  | '7dias'
  | 'mensal'
  | 'ifood'
  | 'base'
  | 'tv-builder'
  | 'integracoes';

export type DashboardTabKey = Exclude<AdminSection, 'integracoes'>;

export interface AdminNavItem {
  key: Exclude<DashboardTabKey, 'tv-builder'>;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { key: 'geral', label: 'Visão Geral', mobileLabel: 'Geral', icon: LayoutGrid },
  { key: 'performance', label: 'Performance', mobileLabel: 'Performance', icon: Gauge },
  { key: '7dias', label: '7 Dias', mobileLabel: '7 Dias', icon: BarChart3 },
  { key: 'mensal', label: 'Mensal', mobileLabel: 'Mensal', icon: CalendarRange },
  { key: 'ifood', label: 'Leads iFood', mobileLabel: 'iFood', icon: Utensils },
  { key: 'base', label: 'Base de Leads', mobileLabel: 'Base', icon: Database },
];

export interface AdminSidebarSyncProps {
  connected: boolean;
  syncing: boolean;
  error?: string | null;
  lastSyncIso?: string | null;
  lastWebhookIso?: string | null;
  totalLeads?: number;
  rateLimitRemaining?: number | null;
}

export interface AdminSidebarProps {
  activeSection: AdminSection;
  totalLeads?: number;
  onSelectTab?: (tab: DashboardTabKey) => void;
  onOpenCommandPalette?: () => void;
  syncState?: AdminSidebarSyncProps;
  onSync?: () => void;
}

function tabHref(key: DashboardTabKey): string {
  return key === 'geral' ? '/' : `/?tab=${key}`;
}

export function AdminSidebar({
  activeSection,
  totalLeads,
  onSelectTab,
  onOpenCommandPalette,
  syncState,
  onSync,
}: AdminSidebarProps) {
  const itemClasses = (active: boolean) =>
    cn(
      'flex w-full min-w-0 items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition',
      active
        ? 'bg-white/[0.085] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
        : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
    );

  const logoBlock = (
    <>
      <EntregoLogo variant="full" className="h-6" />
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
        Marketing · Entrego Itaim
      </p>
    </>
  );

  return (
    <aside className="sticky top-0 z-30 hidden h-screen w-[240px] shrink-0 flex-col overflow-hidden border-r border-white/[0.07] bg-[#0B0B0E]/92 backdrop-blur-md lg:flex">
      {/* Cabeçalho fixo do menu lateral */}
      <div className="shrink-0 px-3.5 pt-5 pb-4">
        {onSelectTab ? (
          <button
            type="button"
            onClick={() => onSelectTab('geral')}
            className="block w-full px-2 text-left transition-opacity hover:opacity-90"
            title="Voltar para Visão Geral"
          >
            {logoBlock}
          </button>
        ) : (
          <Link
            href="/"
            className="block w-full px-2 transition-opacity hover:opacity-90"
            title="Voltar para Visão Geral"
          >
            {logoBlock}
          </Link>
        )}

        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="mt-4 flex w-full items-center justify-between rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-2 text-xs text-zinc-500 transition hover:border-white/[0.15] hover:text-zinc-300"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Acesso rápido…</span>
            </span>
            <kbd className="inline-flex shrink-0 items-center gap-0.5 rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>
        )}
      </div>

      {/* Navegação rolável com segurança em telas de qualquer altura */}
      <nav
        aria-label="Menu principal"
        className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3.5 pb-4"
      >
        <div className="space-y-1">
          <div className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-600">
            Operação
          </div>
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.key;
            const showBadge = item.key === 'base' && typeof totalLeads === 'number' && totalLeads > 0;
            const content = (
              <>
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    className={cn('h-4 w-4 shrink-0', active ? 'text-[#0A66FF]' : 'text-zinc-500')}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {showBadge && (
                  <span className="shrink-0 rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-400">
                    {totalLeads.toLocaleString('pt-BR')}
                  </span>
                )}
              </>
            );

            if (onSelectTab) {
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSelectTab(item.key)}
                  className={itemClasses(active)}
                >
                  {content}
                </button>
              );
            }

            return (
              <Link
                key={item.key}
                href={tabHref(item.key)}
                aria-current={active ? 'page' : undefined}
                className={itemClasses(active)}
              >
                {content}
              </Link>
            );
          })}
        </div>

        <div className="space-y-1">
          <div className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-600">
            Operação TV
          </div>
          {onSelectTab ? (
            <button
              type="button"
              aria-current={activeSection === 'tv-builder' ? 'page' : undefined}
              onClick={() => onSelectTab('tv-builder')}
              className={itemClasses(activeSection === 'tv-builder')}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <SlidersHorizontal
                  className={cn(
                    'h-4 w-4 shrink-0',
                    activeSection === 'tv-builder' ? 'text-[#0A66FF]' : 'text-zinc-500'
                  )}
                />
                <span className="truncate">Configurar TV</span>
              </span>
            </button>
          ) : (
            <Link
              href={tabHref('tv-builder')}
              aria-current={activeSection === 'tv-builder' ? 'page' : undefined}
              className={itemClasses(activeSection === 'tv-builder')}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <SlidersHorizontal
                  className={cn(
                    'h-4 w-4 shrink-0',
                    activeSection === 'tv-builder' ? 'text-[#0A66FF]' : 'text-zinc-500'
                  )}
                />
                <span className="truncate">Configurar TV</span>
              </span>
            </Link>
          )}

          <a
            href="/tv"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex w-full items-center justify-between gap-2 rounded-lg bg-[#0A66FF]/15 px-2.5 py-2 text-xs font-semibold text-[#60A5FA] ring-1 ring-[#0A66FF]/30 transition hover:bg-[#0A66FF]/25 hover:text-white"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Tv className="h-4 w-4 shrink-0" />
              <span className="truncate">Abrir Modo TV</span>
            </span>
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0A66FF]/20 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ExternalLink className="h-2.5 w-2.5" />
            </span>
          </a>
        </div>

        <div className="space-y-1">
          <div className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-600">
            Sistema
          </div>
          <Link
            href="/integracoes"
            aria-current={activeSection === 'integracoes' ? 'page' : undefined}
            className={itemClasses(activeSection === 'integracoes')}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Plug
                className={cn(
                  'h-4 w-4 shrink-0',
                  activeSection === 'integracoes' ? 'text-[#0A66FF]' : 'text-zinc-500'
                )}
              />
              <span className="truncate">Integrações</span>
            </span>
          </Link>
        </div>
      </nav>

      {/* Bloco de sincronização fixo na base */}
      <div className="shrink-0 border-t border-white/[0.07] p-3.5">
        <SyncTelemetryControl
          variant="sidebar"
          connected={syncState?.connected ?? false}
          syncing={syncState?.syncing ?? false}
          error={syncState?.error ?? null}
          lastSyncIso={syncState?.lastSyncIso ?? null}
          lastWebhookIso={syncState?.lastWebhookIso ?? null}
          totalLeads={syncState?.totalLeads ?? totalLeads}
          rateLimitRemaining={syncState?.rateLimitRemaining ?? null}
          onSync={onSync}
        />
      </div>
    </aside>
  );
}

export function AdminMobileHeader({
  activeSection,
  syncing = false,
  onSync,
  onSelectTab,
}: {
  activeSection: AdminSection;
  syncing?: boolean;
  onSync?: () => void;
  onSelectTab?: (tab: DashboardTabKey) => void;
}) {
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const activeEl = navRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    activeEl?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }, [activeSection]);

  const pillCls = (active: boolean) =>
    cn(
      'shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition',
      active
        ? 'bg-white/[0.11] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
        : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
    );

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#09090B]/92 px-4 py-3 backdrop-blur-md lg:hidden">
      <div className="flex items-center justify-between gap-2">
        {onSelectTab ? (
          <button
            type="button"
            onClick={() => onSelectTab('geral')}
            className="text-left"
            title="Voltar para Visão Geral"
          >
            <EntregoLogo variant="full" className="h-5" />
          </button>
        ) : (
          <Link href="/" title="Voltar para Visão Geral">
            <EntregoLogo variant="full" className="h-5" />
          </Link>
        )}

        <div className="flex items-center gap-1.5">
          {onSync && (
            <button
              type="button"
              onClick={onSync}
              disabled={syncing}
              className="rounded-lg border border-white/[0.08] bg-[#111114] p-2 text-zinc-300 disabled:opacity-50"
              title="Sincronizar"
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', syncing && 'animate-spin text-[#0A66FF]')}
              />
            </button>
          )}
          <a
            href="/tv"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A66FF] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Tv className="h-3.5 w-3.5" /> TV
          </a>
        </div>
      </div>

      <nav
        ref={navRef}
        aria-label="Navegação mobile"
        className="mt-3 flex items-center gap-1 overflow-x-auto rounded-lg border border-white/[0.07] bg-[#101014] p-1"
      >
        {ADMIN_NAV_ITEMS.map((item) => {
          const active = activeSection === item.key;
          return onSelectTab ? (
            <button
              key={item.key}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onSelectTab(item.key)}
              className={pillCls(active)}
            >
              {item.mobileLabel}
            </button>
          ) : (
            <Link
              key={item.key}
              href={tabHref(item.key)}
              aria-current={active ? 'page' : undefined}
              className={pillCls(active)}
            >
              {item.mobileLabel}
            </Link>
          );
        })}

        {onSelectTab ? (
          <button
            type="button"
            aria-current={activeSection === 'tv-builder' ? 'page' : undefined}
            onClick={() => onSelectTab('tv-builder')}
            className={pillCls(activeSection === 'tv-builder')}
          >
            TV
          </button>
        ) : (
          <Link
            href={tabHref('tv-builder')}
            aria-current={activeSection === 'tv-builder' ? 'page' : undefined}
            className={pillCls(activeSection === 'tv-builder')}
          >
            TV
          </Link>
        )}

        <Link
          href="/integracoes"
          aria-current={activeSection === 'integracoes' ? 'page' : undefined}
          className={pillCls(activeSection === 'integracoes')}
        >
          Integrações
        </Link>
      </nav>
    </header>
  );
}
