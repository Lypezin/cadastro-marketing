import { NextResponse } from 'next/server';
import { fetchSingleLeadAndBusiness } from '@/lib/datacrazy';
import { mapSingleBusinessToLead } from '@/lib/domain';
import {
  createServerReadClient,
  rpcLogWebhookEvent,
  rpcUpsertSingleLead,
} from '@/lib/supabase-server';
import type { PipelineStage } from '@/lib/types';

function extractIds(payload: Record<string, unknown>): {
  leadId: string | null;
  businessId: string | null;
  eventType: string;
} {
  const data = (payload.data && typeof payload.data === 'object' ? payload.data : {}) as Record<string, unknown>;
  const leadObj = (payload.lead && typeof payload.lead === 'object' ? payload.lead : data.lead || {}) as Record<string, unknown>;
  const bizObj = (payload.business && typeof payload.business === 'object' ? payload.business : data.business || {}) as Record<string, unknown>;

  const eventType = String(
    payload.event || payload.action || payload.type || data.event || 'datacrazy_event'
  );

  const leadId =
    (payload.leadId as string) ||
    (payload.lead_id as string) ||
    (leadObj.id as string) ||
    (data.leadId as string) ||
    (data.lead_id as string) ||
    (bizObj.leadId as string) ||
    (eventType.toLowerCase().includes('lead') ? ((payload.id as string) || (data.id as string)) : null) ||
    null;

  const businessId =
    (payload.businessId as string) ||
    (payload.business_id as string) ||
    (payload.dealId as string) ||
    (payload.deal_id as string) ||
    (bizObj.id as string) ||
    (data.businessId as string) ||
    (eventType.toLowerCase().includes('business') || eventType.toLowerCase().includes('deal')
      ? ((payload.id as string) || (data.id as string))
      : null) ||
    null;

  return { leadId, businessId, eventType };
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const expectedSecret = process.env.DATACRAZY_WEBHOOK_SECRET || '';
  const providedSecret =
    searchParams.get('secret') || request.headers.get('x-webhook-secret') || '';

  if (expectedSecret && providedSecret !== expectedSecret) {
    return NextResponse.json({ error: 'Invalid webhook secret' }, { status: 401 });
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: true, note: 'empty payload ignored' });
  }

  const { leadId, businessId, eventType } = extractIds(payload);

  if (!leadId && !businessId) {
    await rpcLogWebhookEvent({
      source: 'datacrazy',
      event_type: eventType,
      status: 'ignored',
      message: 'Webhook recebido sem leadId/businessId identificável (teste ou evento genérico).',
      payload,
    }).catch(() => {});
    return NextResponse.json({ ok: true, note: 'logged without id' });
  }

  try {
    const sb = createServerReadClient();
    const { data: stagesData } = await sb.from('pipeline_stages').select('*');
    const stages = (stagesData || []) as PipelineStage[];
    const validStageIds = new Set(stages.map((s) => s.id));
    const stageOrderMap: Record<string, number> = {};
    const stageNameMap: Record<string, string> = {};
    stages.forEach((s) => {
      stageOrderMap[s.id] = s.stage_index;
      stageNameMap[s.id] = s.name;
    });

    const { lead, business } = await fetchSingleLeadAndBusiness({
      leadId,
      businessId,
      validStageIds,
    });

    if (!lead) {
      await rpcLogWebhookEvent({
        source: 'datacrazy',
        event_type: eventType,
        lead_id: leadId,
        business_id: businessId,
        status: 'ignored',
        message: 'Lead não encontrado no DataCrazy.',
        payload,
      });
      return NextResponse.json({ ok: true, note: 'lead not found' });
    }

    if (!business) {
      // Lead não está mais na pipeline Status -> remove se existir localmente
      await rpcUpsertSingleLead(
        { lead_id: lead.id, _delete: true },
        {
          source: 'datacrazy',
          event_type: eventType,
          lead_id: lead.id,
          business_id: businessId,
          status: 'removed',
          message: `${lead.name || lead.id} não pertence mais à pipeline Status.`,
          payload,
        }
      );
      return NextResponse.json({ ok: true, action: 'removed', leadId: lead.id });
    }

    const mapped = mapSingleBusinessToLead(business, lead, stageOrderMap, stageNameMap);
    const result = await rpcUpsertSingleLead(mapped, {
      source: 'datacrazy',
      event_type: eventType,
      lead_id: mapped.lead_id,
      business_id: mapped.business_id,
      status: 'ok',
      message: `${mapped.lead_name || 'Lead'} atualizado · Etapa: ${mapped.etapa}`,
      payload,
    });

    return NextResponse.json({
      ok: true,
      action: 'upserted',
      leadId: mapped.lead_id,
      etapa: mapped.etapa,
      version: result.version,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await rpcLogWebhookEvent({
      source: 'datacrazy',
      event_type: eventType,
      lead_id: leadId,
      business_id: businessId,
      status: 'error',
      message,
      payload,
    }).catch(() => {});
    // Retorna 200 para evitar tempestade de retries do DataCrazy, registrando o erro no painel
    return NextResponse.json({ ok: false, error: message }, { status: 200 });
  }
}
