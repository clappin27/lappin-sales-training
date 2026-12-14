import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db, fmtDate, fmtLen } from '@/lib/db';

export const dynamic = 'force-dynamic';
type Utt = { s: number; start: number; t: string };
const ts = (n: number) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;

export default async function CallPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) notFound();
  const sb = db();
  const [{ data: c }, { data: t }, { data: i }] = await Promise.all([
    sb.from('calls').select('*').eq('fub_call_id', id).maybeSingle(),
    sb.from('transcripts').select('text, utterances').eq('fub_call_id', id).maybeSingle(),
    sb.from('call_insights').select('*').eq('fub_call_id', id).maybeSingle(),
  ]);
  if (!c) notFound();
  const { data: p } = c.fub_person_id ? await sb.from('people').select('name, closed_deal, property').eq('fub_person_id', c.fub_person_id).maybeSingle() : { data: null };
  const utt = (t?.utterances || []) as Utt[];
  return (
    <>
      <p><Link href="/calls">← Calls</Link></p>
      <h1>{p?.name || 'Call'} · {fmtDate(c.created_at)}</h1>
      <p className="muted">{fmtLen(c.duration_s)} · {c.direction === 'in' ? 'They called' : 'We called'}{c.team_member ? ` · ${c.team_member}` : ''}{p?.property ? ` · ${p.property}` : ''}
        {c.fub_person_id && <> · <Link href={`/people/${c.fub_person_id}`}>All calls with this person</Link></>}</p>
      {c.audio_status === 'saved' ? <audio controls preload="none" src={`/api/audio/${id}`} /> : <p className="muted">The recording is not saved here yet.</p>}
      {i && (
        <div className="card">
          <b>What this call teaches</b>
          {i.summary && <p>{i.summary}</p>}
          <table><tbody>
            {i.call_result && <tr><th>How it ended</th><td>{String(i.call_result).replaceAll('_', ' ')}</td></tr>}
            {i.opening_line && <tr><th>Opening line</th><td>“{i.opening_line}”{i.opener_type ? <> <span className="tag">{i.opener_type}</span></> : null}</td></tr>}
            {i.seller_first_response && <tr><th>First reply</th><td>“{i.seller_first_response}”</td></tr>}
            {i.rejection_reason && <tr><th>Why they said no</th><td>{i.rejection_reason}{i.rejection_quote ? ` — “${i.rejection_quote}”` : ''}</td></tr>}
            {(i.objections || []).map((o: { category: string; quote?: string; response?: string; worked?: string }, k: number) => (
              <tr key={k}><th>Objection</th><td><span className="tag">{o.category}</span> “{o.quote}”{o.response ? <><br />Answer: “{o.response}” ({o.worked || 'unclear'})</> : null}</td></tr>
            ))}
          </tbody></table>
        </div>
      )}
      <h2>Transcript</h2>
      <p className="muted">Speaker numbers are the transcription service's guess at who is talking.</p>
      {utt.length ? utt.map((u, k) => (
        <div className="turn" key={k}><time>{ts(u.start)}</time><div><span className="who">Speaker {u.s + 1}</span><br />{u.t}</div></div>
      )) : <p>{t?.text || 'No transcript yet.'}</p>}
    </>
  );
}
