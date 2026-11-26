# Blog App (`blog-app`)

The companion blog Next.js application (zone) in the Multi-Zones monorepo, configured with `basePath: "/blog"` and `assetPrefix: "/blog-static"`.

## Routes

All routes are mounted under `/blog` (via `basePath` in [next.config.ts](./next.config.ts)):

- `/blog` — Blog landing page (`app/page.tsx`)
- `/blog/posts` — Blog posts listing (`app/posts/page.tsx`)

> **Important:** Within `blog-app`, use `next/link` with relative paths such as `<Link href="/posts">` or `<Link href="/">` — Next.js automatically prepends `basePath` (`/blog`). Use `<a>` only when linking outside this zone (e.g. back to `main-app`'s `/` or `/about`).

## Commands

Run from the **repository root** (`d:\micro-frontend`) or inside `apps/blog-app`:

```bash
# Development (port 3001)
pnpm --filter blog-app dev

# Production build & start (port 3001)
pnpm --filter blog-app build
pnpm --filter blog-app start

# Lint & typecheck
pnpm --filter blog-app lint
pnpm --filter blog-app exec tsc --noEmit
```

*(In normal usage, start both zones with `pnpm dev` from the root and open http://localhost:3000. See the root [README.md](../../README.md) and [ARCH.md](../../ARCH.md).)*
