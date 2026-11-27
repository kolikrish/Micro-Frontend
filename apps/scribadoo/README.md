# Scribadoo Workspace App (`scribadoo`)

The authenticated teacher workspace zone for **Scribadoo** (running on port `3001`), configured with `assetPrefix: "/scribadoo-static"` and proxied under clean URLs by `apps/main-app`.

## Owned Routes

- `/dashboard` — Executive overview & analytics
- `/batches` — Batch management
- `/attendance` — Daily roll call
- `/students`, `/students/[id]` — Student directory & individual profiles
- `/fees` — Monthly fee ledger, bulk payments, receipts & WhatsApp reminders

## Commands

Run from the **repository root** (`d:\micro-frontend`):

```bash
pnpm --filter scribadoo dev
pnpm --filter scribadoo build
pnpm --filter scribadoo start
pnpm --filter scribadoo exec tsc --noEmit
```

*(In normal usage, start both zones with `pnpm dev` from the repository root and open http://localhost:3000.)*

## Environment Variables

Copy `.env.example` to `.env.local` and set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `ALLOWED_ORIGINS` (optional locally, defaults to allowing `localhost:3000`)
