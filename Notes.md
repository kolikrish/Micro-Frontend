# Implementation Breakdown: Scribadoo Multi-Zones Monorepo

This document explains how **Scribadoo** was split from a single Next.js application into a **2-zone Multi-Zones micro-frontend** (`apps/main-app` + `apps/scribadoo`) with shared `@repo/ui` and `@repo/supabase` workspace packages.

---

## 1. Zone Division Strategy

Instead of keeping an unrelated `blog-app`, Scribadoo was split along its natural functional boundary:

1. **`apps/main-app` (Port `3000`) — Public, Marketing, Legal & Auth Gateway:**
   - Owns `/`, `/login`, `/auth/callback`, `/auth/actions.ts`, `/privacy`, `/terms`, `/robots.ts`, `/sitemap.ts`
   - Owns landing animation dependencies (`gsap`, `lenis`) and `components/landing/*`
   - Proxies workspace routes (`/dashboard*`, `/batches*`, `/attendance*`, `/students*`, `/fees*`, and `/scribadoo-static/*`) to `apps/scribadoo` via `rewrites()` in `next.config.ts`

2. **`apps/scribadoo` (Port `3001`) — Authenticated Teacher Workspace:**
   - Owns `/dashboard`, `/batches`, `/attendance`, `/students`, `/students/[id]`, `/fees`, and all workspace Server Actions (`app/actions/*`)
   - Owns `DashboardProvider`, `DashboardShell`, `recharts` analytics, modals, and views
   - Uses `assetPrefix: "/scribadoo-static"` (without `basePath`) so workspace URLs stay clean (`/dashboard`, `/batches`, etc.) while `_next/static` chunks never collide with `main-app`

---

## 2. Shared Packages Created (`packages/`)

1. **`packages/supabase` (`@repo/supabase`):**
   - Extracts `createClient` (`./client` and `./server`), `updateSession` (`./middleware`), `UserProvider` / `useUser` (`.`), and `getSupabaseConfig` / `requireSupabaseConfig`.
   - Both `main-app` and `scribadoo` share the same Supabase session cookies under `http://localhost:3000`.
   - `signOut()` uses `window.location.assign("/login")` so logging out from `scribadoo` returns across zones to `main-app`'s `/login`.

2. **`packages/ui` (`@repo/ui`):**
   - Extracts shared UI & layout components (`ThemeProvider`, `ThemeToggle`, `SiteFooter`, `LoadingSpinner`, `PageLoadingFallback`, `StatusBadge`, `SearchBar`, `StudentAvatar`, `ViewModeToggle`, `BatchFilterDropdown`).
   - Both apps declare `transpilePackages: ["@repo/ui", "@repo/supabase"]` in `next.config.ts` and `@source "../../../packages/ui/src";` in `app/globals.css`.

---

## 3. Monorepo & Multi-Zone Fixes Applied

- **Removed standalone `scribadoo` lockfiles & `node_modules`** (`package-lock.json`, `pnpm-lock.yaml`, `apps/scribadoo/node_modules`) and removed `apps/blog-app`.
- **Configured `turbopack.root` (`../..`) and `@tailwindcss/turbopack` CSS rules** in both `next.config.ts` files.
- **Cross-zone navigation fixes:**
  - `apps/main-app/app/page.tsx` uses `<a href="/dashboard">` instead of `<Link href="/dashboard">`.
  - `apps/main-app/components/landing/pointer-fill-link.tsx` uses `<a>` for `/dashboard`, `/batches`, `/attendance`, `/students`, `/fees` and `<Link>` for `/login`.
  - `apps/main-app/app/login/login-form.tsx` + `app/auth/actions.ts` navigate via `window.location.assign("/batches")` after email sign-in/sign-up.
  - `apps/scribadoo/next.config.ts` configures `experimental.serverActions.allowedOrigins` for `localhost:3000` (and `ALLOWED_ORIGINS` in production).

---

## 4. Setup & Run Commands

1. Copy `.env.example` to `.env.local` in `apps/main-app` and `apps/scribadoo` with your Supabase URL & Anon Key.
2. Run from the repository root:
   ```bash
   pnpm install
   pnpm dev
   ```
3. Open **http://localhost:3000**.
