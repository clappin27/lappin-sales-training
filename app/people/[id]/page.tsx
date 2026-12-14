import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db, fmtDate, fmtLen } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) notFound();
  const sb = db();
  const [{ data: p }, { data: calls }] = await Promise.all([
    sb.from('people').select('*').eq('fub_person_id', id).maybeSingle(),
    sb.from('calls').select('fub_call_id, created_at, direction, duration_s, transcript_status, audio_status').eq('fub_person_id', id).order('created_at'),
  ]);
  if (!calls?.length && !p) notFound();
  const shown = (calls || []).filter((c) => c.transcript_status === 'done');
  return (
    <>
      <p><Link href="/calls">← Calls</Link></p>
      <h1>{p?.name || `Person ${id}`}</h1>
      <p className="muted">{p?.closed_deal ? 'Closed deal' : ''}{p?.property ? ` · ${p.property}` : ''} · {calls?.length || 0} calls on file, {shown.length} with a transcript, oldest first</p>
      <div className="list">
        {shown.map((c) => (
          <Link key={c.fub_call_id} className="row" href={`/calls/${c.fub_call_id}`}>
            <div className="meta"><span>{fmtDate(c.created_at)}</span><span>{fmtLen(c.duration_s)}</span><span>{c.direction === 'in' ? 'They called' : 'We called'}</span></div>
          </Link>
        ))}
      </div>
    </>
  );
}
