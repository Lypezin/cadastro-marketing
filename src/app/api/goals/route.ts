import { NextResponse } from 'next/server';
import { z } from 'zod';
import { rpcSaveMonthlyGoal } from '@/lib/supabase-server';

const GoalSchema = z.object({
  monthKey: z.string().regex(/^\d{4}-\d{2}$/),
  metaEnv: z.number().int().min(0),
  metaLib: z.number().int().min(0),
  metaRod: z.number().int().min(0),
  custo: z.number().min(0),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = GoalSchema.parse(json);

    await rpcSaveMonthlyGoal(
      parsed.monthKey,
      parsed.metaEnv,
      parsed.metaLib,
      parsed.metaRod,
      parsed.custo
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
