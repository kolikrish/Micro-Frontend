# Main App (`main-app`)

The public, marketing, authentication, and reverse-proxy gateway zone for **Scribadoo** (running on port `3000`).

## Owned Routes

- `/` — Scribadoo landing page (`app/page.tsx`)
- `/login` — Email/password & Google OAuth sign-in (`app/login/page.tsx`)
- `/auth/callback` — Supabase OAuth callback (`app/auth/callback/route.ts`)
- `/privacy`, `/terms` — Legal pages
- Rewrites for `/dashboard*`, `/batches*`, `/attendance*`, `/students*`, `/fees*`, and `/scribadoo-static/*` → `apps/scribadoo` (`SCRIBADOO_DOMAIN`)

## Commands

Run from the **repository root** (`d:\micro-frontend`):

```bash
pnpm --filter main-app dev
pnpm --filter main-app build
pnpm --filter main-app start
pnpm --filter main-app lint
pnpm --filter main-app exec tsc --noEmit
```

## Environment Variables

Copy `.env.example` to `.env.local` and set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SCRIBADOO_DOMAIN` (optional locally, defaults to `http://localhost:3001`)
