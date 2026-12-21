import { NextRequest } from 'next/server';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';

interface LiveFrameState {
  frame: string;
  updatedAt: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __avLiveFrame: LiveFrameState | undefined;
}

export async function GET() {
  const state = globalThis.__avLiveFrame;
  const active = Boolean(state && state.frame && Date.now() - state.updatedAt < 12000);
  return jsonSuccess({
    active,
    frame: active ? state!.frame : '',
    updatedAt: state?.updatedAt || 0,
  });
}

export async function POST(request: NextRequest) {
  const { error } = await requireAuth(request, 'settings:manage');
  if (error) return error;

  try {
    const body = await request.json();
    if (body?.stop) {
      globalThis.__avLiveFrame = undefined;
      return jsonSuccess({ active: false });
    }
    const frame = typeof body?.frame === 'string' ? body.frame : '';
    if (!frame.startsWith('data:image/')) {
      return jsonError('Invalid frame payload', 400);
    }
    globalThis.__avLiveFrame = { frame, updatedAt: Date.now() };
    return jsonSuccess({ active: true });
  } catch {
    return jsonError('Failed to update live frame', 500);
  }
}
