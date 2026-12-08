import { NextResponse } from 'next/server';
import { PIPELINE_STATUS_ID } from '@/lib/constants';
import { listPipelines, listPipelineStages } from '@/lib/datacrazy';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pipelineId = searchParams.get('pipelineId') || PIPELINE_STATUS_ID;

    const [pipelines, stages] = await Promise.all([
      listPipelines(),
      listPipelineStages(pipelineId),
    ]);

    return NextResponse.json({
      pipelines,
      stages,
      pipelineId,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
