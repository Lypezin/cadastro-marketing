import { NextResponse } from 'next/server';
import {
  addDaysISO,
  computeDaySummary,
  computeHeatmapDays,
  computeIfoodSummary,
  computeLeadTimeMetrics,
  computeMonthlySummary,
  computeOperationalInsights,
  computeRecentActivity,
  computeSevenDaysSummary,
  computeSlaRadar,
  computeStageFunnel,
  computeSubpracaModalSummary,
  computeWeekOverWeek,
  todaySP,
} from '@/lib/domain';
import { createServerReadClient, fetchAllPipelineLeadsFromDB } from '@/lib/supabase-server';
import { sanitizeTvConfig } from '@/lib/tv-config';
import type { DashboardFullPayload, DashboardTVPayload, PipelineStage, SyncState } from '@/lib/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('mode') || 'full';
    const hoje = todaySP();
    const refDate = searchParams.get('date') || hoje;
    const monthKey = searchParams.get('month') || hoje.slice(0, 7);
    const useDt1 = searchParams.get('useDt1') === 'true';
    const ifoodDays = Math.min(Math.max(Number(searchParams.get('ifoodDays') || 14), 7), 60);

    const sb = createServerReadClient();

    const [leads, syncRes, costsRes, periodCostsRes, stagesRes, tvCfgRes] = await Promise.all([
      fetchAllPipelineLeadsFromDB(),
      sb.from('sync_state').select('*').eq('id', 'main').maybeSingle(),
      sb.from('daily_costs').select('ref_date, custo'),
      sb.from('period_costs').select('period_key, custo'),
      sb.from('pipeline_stages').select('*').order('stage_index', { ascending: true }),
      sb.from('tv_layout_config').select('config').eq('id', 'default').maybeSingle(),
    ]);

    const dailyCosts: Record<string, number> = {};
    for (const row of costsRes.data || []) {
      dailyCosts[String(row.ref_date)] = Number(row.custo || 0);
    }

    const periodCosts: Record<string, number> = {};
    for (const row of periodCostsRes.data || []) {
      periodCosts[String(row.period_key)] = Number(row.custo || 0);
    }

    const rawSync: SyncState = (syncRes.data as SyncState) || {
      id: 'main',
      status: 'idle',
      in_progress: false,
      started_at: null,
      last_full_sync_at: null,
      last_webhook_at: null,
      last_event_summary: null,
      total_businesses: 0,
      total_leads: leads.length,
      last_duration_ms: null,
      last_error: null,
      rate_limit_remaining: null,
      version: 1,
      updated_at: new Date().toISOString(),
    };

    // Proteção contra lock travado (>3 min sem finalizar)
    const isStaleLock =
      rawSync.in_progress &&
      !!rawSync.started_at &&
      Date.now() - new Date(rawSync.started_at).getTime() > 180_000;

    const syncState: SyncState = isStaleLock
      ? { ...rawSync, in_progress: false, status: 'ok' }
      : rawSync;

    const stages = (stagesRes.data || []) as PipelineStage[];
    const tvConfig = sanitizeTvConfig(tvCfgRes.data?.config);

    const custoDia = dailyCosts[refDate] || 0;
    const custoSemana = periodCosts['week:current'] || 0;
    const custoMensal = periodCosts[`month:${monthKey}`] || 0;

    const daySummary = computeDaySummary(leads, refDate);
    const sevenDays = computeSevenDaysSummary(leads, hoje);
    const monthly = computeMonthlySummary(leads, monthKey, hoje, custoMensal, useDt1);
    const ifood = computeIfoodSummary(leads, hoje, ifoodDays);
    const stageFunnel = computeStageFunnel(leads, stages);
    const recentActivity = computeRecentActivity(leads, hoje, 14);
    const heatmap = computeHeatmapDays(leads, hoje, 84);
    const leadTime = computeLeadTimeMetrics(leads, addDaysISO(hoje, -29), hoje);
    const slaRadar = computeSlaRadar(leads, hoje);
    const subpracaModal = computeSubpracaModalSummary(leads, hoje, 30);
    const weekOverWeek = computeWeekOverWeek(leads, hoje);
    const insights = computeOperationalInsights(
      daySummary.totais.env > 0 ? daySummary.porAtendente : sevenDays.porAtendente,
      daySummary.totais.env > 0 ? daySummary.porRegiao : sevenDays.porRegiao,
      daySummary.filaAguardando,
      leadTime
    );

    if (mode === 'tv') {
      const payload: DashboardTVPayload = {
        hoje,
        serverTime: new Date().toISOString(),
        daySummary,
        sevenDays,
        monthly,
        ifood,
        stageFunnel,
        recentActivity,
        heatmap,
        leadTime,
        insights,
        slaRadar,
        subpracaModal,
        weekOverWeek,
        tvConfig,
        custoDia,
        custoSemana,
        syncState,
      };
      return NextResponse.json(payload, {
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    const payload: DashboardFullPayload = {
      hoje,
      serverTime: new Date().toISOString(),
      daySummary,
      sevenDays,
      monthly,
      ifood,
      stageFunnel,
      recentActivity,
      heatmap,
      leadTime,
      insights,
      slaRadar,
      subpracaModal,
      weekOverWeek,
      tvConfig,
      custoDia,
      custoSemana,
      syncState,
      dailyCosts,
      periodCosts,
      stages,
      leads,
    };

    return NextResponse.json(payload, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
