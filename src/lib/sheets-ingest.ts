import crypto from 'crypto';
import {
  createBusinessInDataCrazy,
  createLeadInDataCrazy,
  findLeadByPhone,
  updateLeadInDataCrazy,
} from './datacrazy';
import { extractDateISO, normalizePhoneBR } from './domain';
import { createServerReadClient, rpcLogSheetIngest } from './supabase-server';
import type { SheetMapping } from './types';

export interface SheetRowInput {
  rowNumber?: number | null;
  data: Record<string, unknown>;
}

export interface SheetRowResult {
  rowNumber: number | null;
  status: 'success' | 'duplicate' | 'error';
  leadId?: string | null;
  businessId?: string | null;
  message?: string;
}

function getCaseInsensitive(obj: Record<string, unknown>, colName: string): string {
  if (!colName) return '';
  if (obj[colName] !== undefined && obj[colName] !== null) return String(obj[colName]).trim();
  const target = colName.trim().toLowerCase();
  for (const [k, v] of Object.entries(obj)) {
    if (k.trim().toLowerCase() === target && v !== undefined && v !== null) {
      return String(v).trim();
    }
  }
  return '';
}

export async function processSingleSheetRow(
  row: SheetRowInput,
  mapping: SheetMapping,
  options?: { skipDedupe?: boolean }
): Promise<SheetRowResult> {
  const sb = createServerReadClient();
  const colMap = mapping.column_map || {};
  const data = row.data || {};

  const leadName = getCaseInsensitive(data, colMap.name || 'Nome') || 'Lead Planilha';
  const rawPhone = getCaseInsensitive(data, colMap.phone || 'Telefone');
  const phone = normalizePhoneBR(rawPhone);
  const email = getCaseInsensitive(data, colMap.email || 'Email');

  const dedupeSeed =
    mapping.dedupe_by === 'phone' && phone
      ? `phone:${phone}`
      : `row:${row.rowNumber ?? ''}:${crypto
          .createHash('sha1')
          .update(JSON.stringify(data))
          .digest('hex')
          .slice(0, 16)}`;

  if (!options?.skipDedupe) {
    const { data: existing } = await sb
      .from('sheet_ingest_logs')
      .select('id, datacrazy_lead_id, datacrazy_business_id')
      .eq('dedupe_key', dedupeSeed)
      .eq('status', 'success')
      .maybeSingle();

    if (existing) {
      await rpcLogSheetIngest({
        dedupe_key: dedupeSeed,
        row_number: row.rowNumber ?? null,
        lead_name: leadName,
        phone,
        dc_lead_id: existing.datacrazy_lead_id,
        dc_business_id: existing.datacrazy_business_id,
        status: 'duplicate',
        error: 'Ignorado: já sincronizado anteriormente.',
        payload: data,
      }).catch(() => {});

      return {
        rowNumber: row.rowNumber ?? null,
        status: 'duplicate',
        leadId: existing.datacrazy_lead_id,
        businessId: existing.datacrazy_business_id,
        message: 'Já sincronizado anteriormente',
      };
    }
  }

  try {
    // Monta payload do Lead
    const leadPayload: Record<string, unknown> = {
      name: leadName,
      type: 'PERSON',
      source: 'Google Sheets',
    };
    if (phone) leadPayload.phone = phone;
    if (email) leadPayload.email = email;

    // Mapeia campos extras para notas/observações estruturadas se houver campos adicionais mapeados
    const extraNotes: string[] = [];
    for (const [dcField, sheetCol] of Object.entries(colMap)) {
      if (['name', 'phone', 'email'].includes(dcField)) continue;
      const val = getCaseInsensitive(data, sheetCol);
      if (!val) continue;
      const dt = dcField.toUpperCase().includes('DT') || dcField.toUpperCase().includes('DIA')
        ? extractDateISO(val) || val
        : val;
      extraNotes.push(`${dcField}: ${dt}`);
    }
    if (extraNotes.length > 0) {
      leadPayload.notes = extraNotes.join(' | ');
    }

    // Procura lead existente pelo telefone para evitar duplicidade no CRM
    let dcLead = phone ? await findLeadByPhone(phone) : null;
    if (dcLead?.id) {
      await updateLeadInDataCrazy(dcLead.id, leadPayload).catch(() => {});
    } else {
      dcLead = await createLeadInDataCrazy(leadPayload);
    }

    let dcBusinessId: string | null = null;
    if (mapping.create_business && mapping.stage_id && dcLead?.id) {
      const biz = await createBusinessInDataCrazy({
        leadId: dcLead.id,
        stageId: mapping.stage_id,
        pipelineId: mapping.pipeline_id,
      });
      dcBusinessId = biz?.id || null;
    }

    await rpcLogSheetIngest({
      dedupe_key: dedupeSeed,
      row_number: row.rowNumber ?? null,
      lead_name: leadName,
      phone,
      dc_lead_id: dcLead?.id || null,
      dc_business_id: dcBusinessId,
      status: 'success',
      error: null,
      payload: data,
    });

    return {
      rowNumber: row.rowNumber ?? null,
      status: 'success',
      leadId: dcLead?.id || null,
      businessId: dcBusinessId,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await rpcLogSheetIngest({
      dedupe_key: dedupeSeed,
      row_number: row.rowNumber ?? null,
      lead_name: leadName,
      phone,
      dc_lead_id: null,
      dc_business_id: null,
      status: 'error',
      error: message.slice(0, 400),
      payload: data,
    }).catch(() => {});

    return {
      rowNumber: row.rowNumber ?? null,
      status: 'error',
      message,
    };
  }
}
