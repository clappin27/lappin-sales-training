import Link from 'next/link';
import { db, fmtDate } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { data: s } = await db().rpc('site_stats');
  const n = (k: string) => Number(s?.[k] ?? 0).toLocaleString();
  return (
    <>
      <h1>Sales Training</h1>
      <p className="muted">Every recorded seller call from Follow Up Boss, with the recording, the transcript and what each call teaches. Texts and emails are coming next.</p>
      <div className="grid">
        <div className="stat"><b>{n('calls')}</b>calls on file</div>
        <div className="stat"><b>{n('recorded')}</b>recordings saved</div>
        <div className="stat"><b>{n('transcribed')}</b>transcripts</div>
        <div className="stat"><b>{n('people')}</b>people with a transcript</div>
        <div className="stat"><b>{n('analyzed')}</b>calls studied</div>
        <div className="stat"><b>{s?.audio_gb ?? 0} GB</b>of audio</div>
      </div>
      <p className="muted">Calls from {fmtDate(s?.first_call)} to {fmtDate(s?.last_call)}.</p>
      <h2>Start here</h2>
      <div className="list">
        <Link className="row" href="/insights"><b>What we learned</b><p>Most common objections, why sellers said no, and which opening lines keep sellers talking.</p></Link>
        <Link className="row" href="/calls"><b>Search the calls</b><p>Find any call by what was said, play the recording and read the transcript.</p></Link>
      </div>
    </>
  );
}
