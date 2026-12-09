import { NextResponse } from 'next/server';
import { PIPELINE_STATUS_ID } from '@/lib/constants';
import {
  fetchPipelineStatusFull,
  fetchPipelineStatusIncremental,
  fetchSingleLeadAndBusiness,
} from '@/lib/datacrazy';
import {
  addDaysISO,
  extractDateISO,
  getAdditionalField,
  mapRawToPipelineLeads,
  mapSingleBusinessToLead,
  mergeLeadAdditionalFields,
  todaySP,
} from '@/lib/domain';
import { CAMPOS_DATACRAZY } from '@/lib/constants';
import type { PipelineLead } from '@/lib/types';
import {
  createServerReadClient,
  rpcFailSync,
  rpcFinalizeIncrementalSync,
  rpcFinalizeSync,
  rpcTryAcquireSyncLock,
  rpcUpsertLeadsInBatches,
} from '@/lib/supabase-server';

export const maxDuration = 60;

function hasLeadFieldsChanged(a: PipelineLead, b: PipelineLead): boolean {
  return (
    a.lead_name !== b.lead_name ||
    a.phone !== b.phone ||
    a.regiao !== b.regiao ||
    a.subpraca !== b.subpraca ||
    a.rodando !== b.rodando ||
    a.ifood !== b.ifood ||
    a.categoria_ifood !== b.categoria_ifood ||
    a.modal !== b.modal ||
    a.dt_enviar !== b.dt_enviar ||
    a.dt_1 !== b.dt_1 ||
    a.liberado_dia !== b.liberado_dia ||
    a.rodou_dia !== b.rodou_dia
  );
}

async function runSync(options: {
  force: boolean;
  cooldownSec: number;
  mode: 'incremental' | 'full' | 'auto';
}) {
  const lock = await rpcTryAcquireSyncLock(options.cooldownSec, options.force);
  if (!lock.acquired) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      reason: lock.reason || 'locked',
    });
  }

  const startedAt = Date.now();
  try {
    // Em modo 'auto', faz full apenas se o banco estiver vazio; caso contrário, incremental (~2s)
    let effectiveMode: 'incremental' | 'full' =
      options.mode === 'full' ? 'full' : 'incremental';

    if (options.mode === 'auto') {
      const sb = createServerReadClient();
      const { count } = await sb
        .from('pipeline_leads')
        .select('lead_id', { count: 'exact', head: true });
      if (!count || count < 100) {
        effectiveMode = 'full';
      }
    }

    if (effectiveMode === 'incremental') {
      const sb = createServerReadClient();
      const yesterdayIso = addDaysISO(todaySP(), -1);
      const { data: openQueueRows } = await sb
        .from('pipeline_leads')
        .select('lead_id')
        .gte('dt_enviar', yesterdayIso)
        .is('liberado_dia', null)
        .limit(30);
      const queueLeadIds = (openQueueRows || [])
        .map((r: { lead_id?: string | null }) => r.lead_id)
        .filter((id): id is string => Boolean(id));

      const raw = await fetchPipelineStatusIncremental(150, queueLeadIds);
      const mappedFromBiz = mapRawToPipelineLeads(raw.stages, raw.businesses, raw.leadsMap);

      const upsertById = new Map<string, PipelineLead>();
      for (const l of mappedFromBiz) upsertById.set(l.lead_id, l);

      // Mescla leads cujos campos adicionais mudaram (ex.: LIBERADO DIA / DT A ENVIAR) sem mover o negócio
      if (raw.leadsOnly.length > 0) {
        const extraIds = raw.leadsOnly.map((l) => l.id).filter(Boolean);
        const existingMap = new Map<string, PipelineLead>();
        const slices: string[][] = [];
        for (let i = 0; i < extraIds.length; i += 200) {
          slices.push(extraIds.slice(i, i + 200));
        }
        const chunkResults = await Promise.all(
          slices.map((slice) =>
            sb.from('pipeline_leads').select('*').in('lead_id', slice)
          )
        );
        for (const res of chunkResults) {
          for (const row of (res.data || []) as PipelineLead[]) {
            existingMap.set(row.lead_id, row);
          }
        }

        const stageOrderMap: Record<string, number> = {};
        const stageNameMap: Record<string, string> = {};
        const validStageIds = new Set<string>();
        raw.stages.forEach((s) => {
          stageOrderMap[s.id] = s.index;
          stageNameMap[s.id] = s.name;
          validStageIds.add(s.id);
        });

        const brandNewLeads: typeof raw.leadsOnly = [];
        for (const leadObj of raw.leadsOnly) {
          if (!leadObj.id || upsertById.has(leadObj.id)) continue;
          const existing = existingMap.get(leadObj.id);
          if (existing) {
            const merged = mergeLeadAdditionalFields(existing, leadObj);
            if (hasLeadFieldsChanged(existing, merged)) {
              upsertById.set(leadObj.id, merged);
            }
          } else {
            const hasDate =
              Boolean(extractDateISO(getAdditionalField(leadObj, CAMPOS_DATACRAZY.dtEnviar))) ||
              Boolean(extractDateISO(getAdditionalField(leadObj, CAMPOS_DATACRAZY.liberadoDia)));
            if (hasDate && brandNewLeads.length < 6) {
              brandNewLeads.push(leadObj);
            }
          }
        }

        // Busca o negócio na pipeline Status apenas para eventuais leads novos ausentes no Supabase
        for (let i = 0; i < brandNewLeads.length; i += 4) {
          const batch = brandNewLeads.slice(i, i + 4);
          const resolved = await Promise.all(
            batch.map((l) =>
              fetchSingleLeadAndBusiness({ leadId: l.id, validStageIds }).catch(() => ({
                lead: null,
                business: null,
              }))
            )
          );
          for (const item of resolved) {
            if (item.lead && item.business) {
              const mapped = mapSingleBusinessToLead(
                item.business,
                item.lead,
                stageOrderMap,
                stageNameMap
              );
              upsertById.set(mapped.lead_id, mapped);
            }
          }
        }
      }

      const mappedLeads = Array.from(upsertById.values());

      if (mappedLeads.length > 0) {
        await rpcUpsertLeadsInBatches(mappedLeads, 500);
      }

      const stagesPayload = raw.stages.map((s) => ({
        id: s.id,
        pipeline_id: PIPELINE_STATUS_ID,
        name: s.name,
        stage_index: s.index,
      }));

      const durationMs = Date.now() - startedAt;
      const finalized = await rpcFinalizeIncrementalSync(stagesPayload, {
        summary: `Sync rápido: ${mappedLeads.length} recentes atualizados em ${(durationMs / 1000).toFixed(1)}s`,
        total_businesses: raw.totalBusinesses,
        duration_ms: durationMs,
        rate_limit_remaining: raw.rateLimitRemaining,
      });

      return NextResponse.json({
        ok: true,
        skipped: false,
        mode: 'incremental',
        updatedLeads: mappedLeads.length,
        mergedLeadOnlyCount: mappedLeads.length - mappedFromBiz.length,
        totalBusinesses: raw.totalBusinesses,
        totalLeads: finalized.total_leads,
        durationMs,
        rateLimitRemaining: raw.rateLimitRemaining,
        version: finalized.version,
      });
    }

    // Modo completo (cron matinal ou carga completa)
    const raw = await fetchPipelineStatusFull();
    const mappedLeads = mapRawToPipelineLeads(raw.stages, raw.businesses, raw.leadsMap);

    await rpcUpsertLeadsInBatches(mappedLeads, 800);

    const stagesPayload = raw.stages.map((s) => ({
      id: s.id,
      pipeline_id: PIPELINE_STATUS_ID,
      name: s.name,
      stage_index: s.index,
    }));

    const durationMs = Date.now() - startedAt;
    const finalized = await rpcFinalizeSync(
      stagesPayload,
      mappedLeads.map((l) => l.lead_id),
      {
        summary: `Sync completo: ${mappedLeads.length} leads (${raw.businesses.length} negócios) em ${(durationMs / 1000).toFixed(1)}s`,
        total_businesses: raw.businesses.length,
        total_leads: mappedLeads.length,
        duration_ms: durationMs,
        rate_limit_remaining: raw.rateLimitRemaining,
      }
    );

    return NextResponse.json({
      ok: true,
      skipped: false,
      mode: 'full',
      totalBusinesses: raw.businesses.length,
      totalLeads: mappedLeads.length,
      deletedOrphans: finalized.deleted,
      durationMs,
      rateLimitRemaining: raw.rateLimitRemaining,
      version: finalized.version,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await rpcFailSync(message).catch(() => {});
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const authHeader = request.headers.get('authorization') || '';
  const secretQuery = searchParams.get('secret') || '';
  const cronSecret = process.env.CRON_SECRET || '';

  const isAuthorized =
    !cronSecret ||
    authHeader === `Bearer ${cronSecret}` ||
    secretQuery === cronSecret;

  if (!isAuthorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const force = searchParams.get('force') === 'true';
  const modeParam = searchParams.get('mode');
  const mode =
    modeParam === 'full' ? 'full' : modeParam === 'incremental' ? 'incremental' : 'full';
  return runSync({ force, cooldownSec: 90, mode });
}

export async function POST(request: Request) {
  let body: { force?: boolean; cooldownSec?: number; mode?: 'incremental' | 'full' | 'auto' } = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  return runSync({
    force: Boolean(body.force),
    cooldownSec: typeof body.cooldownSec === 'number' ? body.cooldownSec : 90,
    mode: body.mode === 'full' ? 'full' : body.mode === 'incremental' ? 'incremental' : 'auto',
  });
}
