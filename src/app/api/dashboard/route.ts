import { NextResponse } from 'next/server';
import {
  computeDaySummary,
  computeIfoodSummary,
  computeMonthlySummary,
  computeSevenDaysSummary,
  todaySP,
} from '@/lib/domain';
import { createServerReadClient, fetchAllPipelineLeadsFromDB } from '@/lib/supabase-server';
import type { DashboardFullPayload, DashboardTVPayload, MonthlyGoal, PipelineStage, SyncState } from '@/lib/types';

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

    const [leads, syncRes, costsRes, periodCostsRes, goalsRes, stagesRes] = await Promise.all([
      fetchAllPipelineLeadsFromDB(),
      sb.from('sync_state').select('*').eq('id', 'main').maybeSingle(),
      sb.from('daily_costs').select('ref_date, custo'),
      sb.from('period_costs').select('period_key, custo'),
      sb.from('monthly_goals').select('*'),
      sb.from('pipeline_stages').select('*').order('stage_index', { ascending: true }),
    ]);

    const dailyCosts: Record<string, number> = {};
    for (const row of costsRes.data || []) {
      dailyCosts[String(row.ref_date)] = Number(row.custo || 0);
    }

    const periodCosts: Record<string, number> = {};
    for (const row of periodCostsRes.data || []) {
      periodCosts[String(row.period_key)] = Number(row.custo || 0);
    }

    const monthlyGoals: Record<string, MonthlyGoal> = {};
    for (const row of goalsRes.data || []) {
      monthlyGoals[String(row.month_key)] = {
        month_key: String(row.month_key),
        meta_env: Number(row.meta_env || 0),
        meta_lib: Number(row.meta_lib || 0),
        meta_rod: Number(row.meta_rod || 0),
        custo: Number(row.custo || 0),
      };
    }

    const syncState: SyncState = (syncRes.data as SyncState) || {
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

    const daySummary = computeDaySummary(leads, refDate);
    const sevenDays = computeSevenDaysSummary(leads, hoje);
    const monthly = computeMonthlySummary(leads, monthKey, hoje, monthlyGoals[monthKey], useDt1);
    const ifood = computeIfoodSummary(leads, hoje, ifoodDays);

    const custoDia = dailyCosts[refDate] || 0;
    const custoSemana = periodCosts['week:current'] || 0;

    if (mode === 'tv') {
      const payload: DashboardTVPayload = {
        hoje,
        serverTime: new Date().toISOString(),
        daySummary,
        sevenDays,
        monthly,
        ifood,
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
      custoDia,
      custoSemana,
      syncState,
      dailyCosts,
      periodCosts,
      monthlyGoals,
      stages: (stagesRes.data || []) as PipelineStage[],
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
