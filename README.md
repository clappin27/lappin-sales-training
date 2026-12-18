# Sales Training

Every recorded seller call from Follow Up Boss (recording, transcript, what it teaches), with texts and emails to follow. Separate from the Lappin Intelligence Hub.

- Database and storage: Supabase project `mqihdiftonrgavhmdhmm`. Recordings are in the private `recordings` bucket; the site plays them through short-lived signed links.
- Import: the `ingest` edge function saves audio and transcribes it with the `DEEPGRAM_API_KEY` secret set in the Supabase project.
- Site: Next.js on Vercel. Needs `SUPABASE_SECRET_KEY` (see `.env.example`); `SUPABASE_URL` is optional and defaults to this project. Server-side only; no key reaches the browser.
- Follow Up Boss is read only. Nothing here writes to it.
- Call content is customer data: never commit transcripts, recordings or exports to this repo.
