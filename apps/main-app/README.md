# Main App (`main-app`)

The host Next.js application in the Multi-Zones monorepo. It serves the root routes directly and proxies `/blog` and `/blog-static` requests to `blog-app`.

## Routes

- `/` — Home page (`app/page.tsx`)
- `/about` — About page (`app/about/page.tsx`)
- `/blog`, `/blog/:path+`, `/blog-static/:path+` — Proxied to `blog-app` via `rewrites()` in [next.config.ts](./next.config.ts)

## Commands

Run from the **repository root** (`d:\micro-frontend`) or inside `apps/main-app`:

```bash
# Development (port 3000)
pnpm --filter main-app dev

# Production build & start
pnpm --filter main-app build
pnpm --filter main-app start

# Lint & typecheck
pnpm --filter main-app lint
pnpm --filter main-app exec tsc --noEmit
```

*(To start both zones together, run `pnpm dev` from the repository root. See the root [README.md](../../README.md) and [ARCH.md](../../ARCH.md).)*

## Environment Variables

- `BLOG_DOMAIN` *(optional, defaults to `http://localhost:3001`)* — Base URL of the `blog-app` deployment without a trailing slash.
