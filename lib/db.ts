import 'server-only';
import { createClient } from '@supabase/supabase-js';

export function db() {
  // The project address is not a secret, so it has a default. Only the key must be set in Vercel.
  const url = process.env.SUPABASE_URL || 'https://mqihdiftonrgavhmdhmm.supabase.co';
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error('SUPABASE_SECRET_KEY must be set');
  return createClient(url, key, { auth: { persistSession: false } });
}

export const fmtDate = (s: string | null) => s ? new Date(s).toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
export const fmtLen = (s: number | null) => { const n = s || 0; return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
