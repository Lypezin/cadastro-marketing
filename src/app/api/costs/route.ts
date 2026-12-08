import { NextResponse } from 'next/server';
import { z } from 'zod';
import { rpcSaveDailyCost, rpcSavePeriodCost } from '@/lib/supabase-server';

const CostSchema = z.union([
  z.object({
    type: z.literal('daily'),
    refDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    custo: z.number().min(0),
  }),
  z.object({
    type: z.literal('period'),
    periodKey: z.string().min(1).max(60),
    custo: z.number().min(0),
  }),
]);

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = CostSchema.parse(json);

    if (parsed.type === 'daily') {
      await rpcSaveDailyCost(parsed.refDate, parsed.custo);
    } else {
      await rpcSavePeriodCost(parsed.periodKey, parsed.custo);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
