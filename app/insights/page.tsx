import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';
type Item = { k: string; n: number; calls?: number; worked?: number; kept?: number; pct?: number; quotes?: string[]; good_responses?: string[]; examples?: string[] };
const label = (s: string) => s.replaceAll('_', ' ');

export default async function Insights() {
  const { data } = await db().rpc('site_insights');
  const d = (data || {}) as { analyzed?: number; results?: Item[]; rejections?: Item[]; objections?: Item[]; openers?: Item[] };
  if (!d.analyzed) return (<><h1>What we learned</h1><p>The calls are still being imported and studied. This page fills in as each call is read.</p></>);
  return (
    <>
      <h1>What we learned</h1>
      <p className="muted">From {Number(d.analyzed).toLocaleString()} calls studied so far. Counts update as more calls are read.</p>
      <h2>Opening lines that keep sellers talking</h2>
      <p className="muted">Only calls where the seller answered. "Kept talking" means the call went past the opener into a real conversation.</p>
      <table><thead><tr><th>Opener</th><th>Calls</th><th>Kept talking</th></tr></thead><tbody>
        {(d.openers || []).map((o) => (<tr key={o.k}><td><b>{label(o.k)}</b>{(o.examples || []).map((e, k) => <div key={k} className="muted">“{e}”</div>)}</td><td>{o.n}</td><td>{o.pct}%</td></tr>))}
      </tbody></table>
      <h2>Why sellers said no</h2>
      <table><thead><tr><th>Reason</th><th>Calls</th></tr></thead><tbody>
        {(d.rejections || []).map((o) => (<tr key={o.k}><td><b>{label(o.k)}</b>{(o.quotes || []).map((e, k) => <div key={k} className="muted">“{e}”</div>)}</td><td>{o.n}</td></tr>))}
      </tbody></table>
      <h2>Most common objections</h2>
      <table><thead><tr><th>Objection</th><th>Times</th><th>Answered well</th></tr></thead><tbody>
        {(d.objections || []).map((o) => (<tr key={o.k}><td><b>{label(o.k)}</b>{(o.quotes || []).map((e, k) => <div key={k} className="muted">“{e}”</div>)}
          {(o.good_responses || []).length > 0 && <div>What worked: {(o.good_responses || []).map((e, k) => <div key={k}>“{e}”</div>)}</div>}</td><td>{o.n}</td><td>{o.worked}</td></tr>))}
      </tbody></table>
      <h2>How calls ended</h2>
      <table><tbody>{(d.results || []).map((o) => (<tr key={o.k}><td>{label(o.k)}</td><td>{o.n}</td></tr>))}</tbody></table>
    </>
  );
}
