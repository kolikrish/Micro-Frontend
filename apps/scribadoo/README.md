# Scribadoo Workspace App (`scribadoo`)

The teacher workspace zone for **Scribadoo** (running on port `3001`), configured with `assetPrefix: "/scribadoo-static"` and proxied under clean URLs by `apps/main-app`. All workspace data is stored locally in browser `IndexedDB` via `@repo/local-db`.

## Owned Routes

- `/dashboard` — Executive overview & analytics
- `/batches` — Batch management
- `/attendance` — Daily roll call
- `/students`, `/students/[id]` — Student directory & individual profiles
- `/fees` — Monthly fee ledger, bulk payments & receipts

## Commands

Run from the **repository root** (`d:\micro-frontend`):

```bash
pnpm --filter scribadoo dev
pnpm --filter scribadoo build
pnpm --filter scribadoo start
pnpm --filter scribadoo exec tsc --noEmit
```

*(In normal usage, start both zones with `pnpm dev` from the repository root and open http://localhost:3000.)*
