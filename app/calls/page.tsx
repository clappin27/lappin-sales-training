import Link from 'next/link';
import { db, fmtDate, fmtLen } from '@/lib/db';

export const dynamic = 'force-dynamic';
const PAGE = 50;
type Row = { fub_call_id: number; fub_person_id: number | null; created_at: string; direction: string; duration_s: number; person_name: string | null; closed_deal: boolean; snippet: string; call_result: string | null; total: number };

export default async function Calls({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const q = (sp.q || '').slice(0, 200), min = Number(sp.min || 15), dir = sp.dir === 'in' || sp.dir === 'out' ? sp.dir : null;
  const closed = sp.closed === '1', page = Math.max(0, Number(sp.page || 0));
  const { data, error } = await db().rpc('site_calls', { q: q || null, min_s: min, dir, closed_only: closed, lim: PAGE, off: page * PAGE });
  const rows = (data || []) as Row[];
  const total = rows[0]?.total ?? 0;
  const link = (p: number) => `/calls?${new URLSearchParams({ ...(q && { q }), min: String(min), ...(dir && { dir }), ...(closed && { closed: '1' }), page: String(p) })}`;
  return (
    <>
      <h1>Calls</h1>
      <form className="filters">
        <input type="search" name="q" defaultValue={q} placeholder='Words said on the call, e.g. "too low" or probate' />
        <select name="min" defaultValue={String(min)}>
          <option value="15">15 sec or longer</option><option value="60">1 min or longer</option><option value="180">3 min or longer</option><option value="600">10 min or longer</option>
        </select>
        <select name="dir" defaultValue={dir || ''}><option value="">In and out</option><option value="out">We called</option><option value="in">They called</option></select>
        <select name="closed" defaultValue={closed ? '1' : ''}><option value="">Everyone</option><option value="1">Closed deals only</option></select>
        <button>Search</button>
      </form>
      {error && <p className="muted">Could not load calls: {error.message}</p>}
      <p className="muted">{Number(total).toLocaleString()} calls with a transcript</p>
      <div className="list">
        {rows.map((r) => (
          <Link key={r.fub_call_id} className="row" href={`/calls/${r.fub_call_id}`}>
            <div className="meta">
              <span>{fmtDate(r.created_at)}</span><span>{fmtLen(r.duration_s)}</span><span>{r.direction === 'in' ? 'They called' : 'We called'}</span>
              {r.person_name && <span>{r.person_name}</span>}{r.closed_deal && <span className="tag">closed deal</span>}{r.call_result && <span className="tag">{r.call_result.replaceAll('_', ' ')}</span>}
            </div>
            <p>{r.snippet}</p>
          </Link>
        ))}
      </div>
      <div className="pager">
        {page > 0 ? <Link href={link(page - 1)}>← Newer</Link> : <span />}
        {(page + 1) * PAGE < total ? <Link href={link(page + 1)}>Older →</Link> : <span />}
      </div>
    </>
  );
}
