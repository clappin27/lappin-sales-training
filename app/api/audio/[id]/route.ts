import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Short-lived link to a private recording; the bucket itself is never public.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) return new NextResponse('Not found', { status: 404 });
  const sb = db();
  const { data: c } = await sb.from('calls').select('audio_path').eq('fub_call_id', id).maybeSingle();
  if (!c?.audio_path) return new NextResponse('Not found', { status: 404 });
  const { data, error } = await sb.storage.from('recordings').createSignedUrl(c.audio_path, 600);
  if (error || !data) return new NextResponse('Unavailable', { status: 502 });
  return NextResponse.redirect(data.signedUrl, { headers: { 'Cache-Control': 'no-store' } });
}
