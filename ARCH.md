# Architecture Guide (`ARCH.md`)

This document explains how the **Next.js Multi-Zones** micro-frontend architecture, shared packages, routing, styling, and data sharing work in this monorepo.

---

## 1. High-Level Multi-Zones Request Flow

Users interact with a single domain (`http://localhost:3000` locally, or `https://yourdomain.com` in production). `main-app` acts as the entry point and proxies `/blog*` and `/blog-static/*` requests to `blog-app`:

```mermaid
flowchart LR
    B["Browser (Single Origin :3000)"] --> M["main-app (:3000)"]
    M -->|"/, /about, /_next/*"| MPages["main-app Pages & Assets"]
    M -->|"/blog, /blog/:path+"| BL["blog-app (:3001) via rewrites()"]
    M -->|"/blog-static/:path+"| BS["blog-app (:3001) Static Assets"]
```

### Why Multi-Zones?
- **Independent builds & deployments:** `main-app` and `blog-app` are separate Next.js 16 applications. Each can be built, scaled, and deployed on its own schedule.
- **Unified user experience:** Both apps are served under one domain and share a common `Navbar` via `@repo/ui`.

---

## 2. Zone Configuration Details

### `apps/main-app` (Default / Host Zone)
- Configured in `apps/main-app/next.config.ts`:
  - `transpilePackages: ["@repo/ui"]` compiles workspace TypeScript/JSX components from `packages/ui`.
  - `turbopack.root` points to `../..` (the monorepo root) so Turbopack resolves pnpm-linked packages and `@repo/ui`.
  - `turbopack.rules["*.css"]` applies `@tailwindcss/turbopack` for Tailwind CSS v4.
  - `rewrites()` forwards:
    - `/blog` → `${BLOG_DOMAIN}/blog`
    - `/blog/:path+` → `${BLOG_DOMAIN}/blog/:path+`
    - `/blog-static/:path+` → `${BLOG_DOMAIN}/blog-static/:path+`
  - `BLOG_DOMAIN` defaults to `http://localhost:3001` in development.

### `apps/blog-app` (Sub-Path Zone)
- Configured in `apps/blog-app/next.config.ts`:
  - `basePath: "/blog"` mounts all routes under `/blog` (`app/page.tsx` → `/blog`, `app/posts/page.tsx` → `/blog/posts`).
  - `assetPrefix: "/blog-static"` namespaces `blog-app`'s `_next/static/*` JS/CSS chunks under `/blog-static/_next/...` so they never collide with `main-app`'s `/_next/...` assets. Next.js 16 automatically maps `/blog-static/_next/:path+` internally to `/blog/_next/:path+`.
  - `transpilePackages: ["@repo/ui"]`, `turbopack.root`, and `turbopack.rules["*.css"]` match `main-app`.
  - Runs on port `3001` (`next dev -p 3001` / `next start -p 3001`).

> **Note on `public/` files in `blog-app`:** `assetPrefix` only prefixes `/_next/static/*` assets. Any static files placed in `apps/blog-app/public/` should be referenced with the `/blog/` prefix (e.g., `/blog/logo.png`).

---

## 3. Navigation Rules (Soft vs. Hard Navigation)

| Navigation Type | Example | Component to Use | Browser Behavior |
| :--- | :--- | :--- | :--- |
| **Same zone (`main-app`)** | `/` ↔ `/about` | `<Link href="/about">` | **Soft navigation** (client-side transition, no page reload) |
| **Same zone (`blog-app`)** | `/blog` ↔ `/blog/posts` | `<Link href="/posts">` / `<Link href="/">` | **Soft navigation** (`basePath: "/blog"` is prefixed automatically) |
| **Cross-zone** | `/` → `/blog` or `/blog` → `/` | `<a href="/blog">` / `<a href="/">` | **Hard navigation** (full document load) |

### Why Cross-Zone Navigation Reloads the Browser Tab
`main-app` and `blog-app` are two completely separate Next.js builds with independent React trees and App Router manifests. Using `<Link>` across zones does not work because one zone's router does not know the other zone's routes or RSC payloads. Therefore, cross-zone links use `<a>` tags, which causes a standard browser navigation (and brief tab reload).

- **Tip:** In `pnpm dev`, the first visit to a route in another zone also triggers on-demand Turbopack compilation, making it slower than production (`pnpm build` + `pnpm start`).

---

## 4. Shared UI Package (`@repo/ui`)

- Located at `packages/ui` with entrypoint `packages/ui/src/index.ts`.
- Exports `Navbar` and `Button`.
- Both apps render `<Navbar />` inside their root `app/layout.tsx`.
- Both apps' `app/globals.css` include `@source "../../../packages/ui/src";` so Tailwind CSS v4 scans classes used inside `packages/ui`.
- `Navbar` uses `<a>` tags so links between `/`, `/about`, and `/blog` always work cleanly regardless of which zone renders the navbar.

---

## 5. Sharing & Passing Data Between Zones

Because cross-zone navigation performs a hard reload between separate React applications, **in-memory client state** (React Context, `useState`, Redux/Zustand stores) is **not** preserved across zones.

Because both zones are served under the **same origin** (`localhost:3000` or your production domain), use these mechanisms instead:

1. **HTTP Cookies (Recommended for Auth, Sessions, Preferences):**
   - Cookies (including `HttpOnly` cookies) set on the primary origin are sent to both `main-app` and `blog-app` on server and client requests, and can be read during SSR via `cookies()` from `next/headers`.
2. **URL Query / Path Parameters:**
   - Pass transient navigation state via links (e.g., `/blog?tag=nextjs`) and read it via `searchParams` in Next.js pages.
3. **Browser Storage (`localStorage` / `sessionStorage`):**
   - Shared across zones on the same origin for client-only state (Client Components only; unavailable during SSR).
4. **Shared Backend / API / Database:**
   - Both apps read/write core business data from the same API or database using the shared session cookie/token.
5. **Shared Workspace Packages (Build-time code sharing):**
   - Add packages under `packages/*` (similar to `packages/ui`) to share TypeScript types, validation schemas, and API client utilities across apps.

---

## 6. Monorepo Production Deployment Notes (Vercel)

- Deploy as **two separate Vercel projects** from the same repo (`Root Directory`: `apps/main-app` and `apps/blog-app`).
- Deploy `blog-app` first so you have its URL for `main-app`'s `BLOG_DOMAIN` environment variable.
- Remember that `next.config.ts` `rewrites()` captures `process.env.BLOG_DOMAIN` at **build time** — redeploy `main-app` if `BLOG_DOMAIN` changes.
- If using Server Actions in `blog-app`, configure `experimental.serverActions.allowedOrigins` with your user-facing domain so origin checks pass behind `main-app`'s proxy.
