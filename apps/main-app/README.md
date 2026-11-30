# Main App (`main-app`)

The public, marketing, local authentication, and reverse-proxy gateway zone for **Scribadoo** (running on port `3000`).

## Owned Routes

- `/` — Scribadoo landing page (`app/page.tsx`)
- `/login` — Local workspace sign-in & demo account setup (`app/login/page.tsx`)
- `/privacy`, `/terms` — Legal pages
- Rewrites for `/dashboard*`, `/batches*`, `/attendance*`, `/students*`, `/fees*`, and `/scribadoo-static/*` → `apps/scribadoo` (`http://localhost:3001`)

## Commands

Run from the **repository root** (`d:\micro-frontend`):

```bash
pnpm --filter main-app dev
pnpm --filter main-app build
pnpm --filter main-app start
pnpm --filter main-app lint
pnpm --filter main-app exec tsc --noEmit
```
