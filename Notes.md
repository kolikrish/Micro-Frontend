# Implementation Breakdown: Scribadoo Local Multi-Zones Monorepo

This document explains how **Scribadoo** is structured as a **2-zone Multi-Zones micro-frontend** (`apps/main-app` + `apps/scribadoo`) running entirely on browser-local persistence (`IndexedDB` + `localStorage`) via shared `@repo/ui` and `@repo/local-db` workspace packages.

---

## 1. Zone Division Strategy

1. **`apps/main-app` (Port `3000`) — Public, Marketing, Legal & Auth Gateway:**
   - Owns `/`, `/login`, `/privacy`, `/terms`, `/robots.ts`, `/sitemap.ts`
   - Owns landing animation dependencies (`gsap`, `lenis`) and `components/landing/*`
   - Proxies workspace routes (`/dashboard*`, `/batches*`, `/attendance*`, `/students*`, `/fees*`, and `/scribadoo-static/*`) to `apps/scribadoo` via `rewrites()` in `next.config.ts`

2. **`apps/scribadoo` (Port `3001`) — Teacher Workspace:**
   - Owns `/dashboard`, `/batches`, `/attendance`, `/students`, `/students/[id]`, `/fees`, powered by client-side `@repo/local-db` queries and mutations
   - Owns `DashboardProvider`, `DashboardShell`, `recharts` analytics, modals, and views
   - Uses `assetPrefix: "/scribadoo-static"` (without `basePath`) so workspace URLs stay clean (`/dashboard`, `/batches`, etc.) while `_next/static` chunks never collide with `main-app`

---

## 2. Shared Packages (`packages/`)

1. **`packages/local-db` (`@repo/local-db`):**
   - Provides browser `IndexedDB` stores (`profiles`, `batches`, `students`, `enrollments`, `attendance_records`, `fee_records`, `payment_transactions`, `meta`) with one-time initial sample seeding and `teacher_id` scoping (`scribadoo-local-user`).
   - Provides `localStorage`-backed `UserProvider`, `useUser`, `createLocalSession`, and `clearLocalSession`.
   - Emits `scribadoo-db-change` + `BroadcastChannel` notifications on every write so views stay synchronized.

2. **`packages/ui` (`@repo/ui`):**
   - Provides shared UI & layout components (`ThemeProvider`, `ThemeToggle`, `SiteFooter`, `LoadingSpinner`, `PageLoadingFallback`, `StatusBadge`, `SearchBar`, `StudentAvatar`, `ViewModeToggle`, `BatchFilterDropdown`).
   - Both apps declare `transpilePackages: ["@repo/ui", "@repo/local-db"]` in `next.config.ts` and `@source "../../../packages/ui/src";` in `app/globals.css`.

---

## 3. Setup & Run Commands

From the repository root (`d:\micro-frontend`):

```bash
pnpm install
pnpm dev
```

Open **http://localhost:3000**.
