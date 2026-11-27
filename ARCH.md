# Architecture Guide (`ARCH.md`)

This document describes the **Next.js Multi-Zones** architecture used to split **Scribadoo** into two independently deployable applications (`main-app` and `scribadoo`) sharing `@repo/ui` and `@repo/supabase`.

---

## 1. Zone Split & Request Flow

Users interact with a single origin (`http://localhost:3000` locally, or `https://yourdomain.com` in production). `main-app` serves public/auth pages directly and proxies all authenticated workspace routes and static chunks to `scribadoo`:

```mermaid
flowchart LR
    B["Browser (Single Origin :3000)"] --> M["main-app (:3000)"]
    M -->|"/, /login, /auth/*, /privacy, /terms, /_next/*"| Pub["main-app (Public & Auth Zone)"]
    M -->|"/dashboard*, /batches*, /attendance*, /students*, /fees*"| Sc["scribadoo (:3001) via rewrites()"]
    M -->|"/scribadoo-static/:path+"| ScS["scribadoo (:3001) Static Assets"]
```

---

## 2. Why Split Scribadoo This Way?

1. **Bundle Isolation:**
   - `main-app` carries GSAP + Lenis for landing animations without shipping them to the daily teacher dashboard.
   - `scribadoo` carries Recharts and heavy CRUD modals/views without slowing down the marketing landing page or `/login`.
2. **Independent Deployments:**
   - Marketing copy, SEO (`robots.ts`, `sitemap.ts`), and auth UI can deploy in `main-app` without rebuilding the dashboard zone, and vice versa.
3. **Clean URLs without a Prefix:**
   - `scribadoo` uses `assetPrefix: "/scribadoo-static"` **without** `basePath`, so workspace routes stay clean (`/dashboard`, `/batches`, `/attendance`, `/students`, `/fees`) while Next.js static chunks remain namespaced under `/scribadoo-static/_next/...`.

---

## 3. Shared Workspace Packages

### `@repo/ui` (`packages/ui`)
Shared React UI primitives and layout components used across zones:
- `ThemeProvider`, `ThemeToggle`, `SiteFooter`, `LoadingSpinner`, `PageLoadingFallback`
- `StatusBadge`, `SearchBar`, `StudentAvatar`, `ViewModeToggle`, `BatchFilterDropdown`
- Both apps include `@source "../../../packages/ui/src";` in `app/globals.css` so Tailwind CSS v4 compiles all utility classes used inside `@repo/ui`.

### `@repo/supabase` (`packages/supabase`)
Shared authentication and Supabase SSR plumbing:
- `@repo/supabase/client` — browser client (`createBrowserClient`)
- `@repo/supabase/server` — server client (`createServerClient` with `connection()` + `cookies()`)
- `@repo/supabase/middleware` — `updateSession()` used in both apps' `proxy.ts`
- `@repo/supabase` — `UserProvider` and `useUser` (performs cross-zone `window.location.assign("/login")` on `signOut()`)

---

## 4. Navigation & Server Actions Across Zones

| Navigation | Component / Mechanism | Behavior |
| :--- | :--- | :--- |
| `/` ↔ `/login` ↔ `/privacy` ↔ `/terms` | `next/link` (`<Link>`) | Soft navigation inside `main-app` |
| `/dashboard` ↔ `/batches` ↔ `/attendance` ↔ `/students` ↔ `/fees` | `next/link` (`<Link>`) | Soft navigation inside `scribadoo` |
| `/` → `/dashboard` or `/batches` | `<a href="...">` (`PointerFillLink` auto-detects cross-zone paths) | Hard cross-zone navigation into `scribadoo` |
| Login form success → `/batches` | `window.location.assign("/batches")` | Hard cross-zone navigation into `scribadoo` |
| `signOut()` or unauthenticated SSR → `/login` | `window.location.assign("/login")` / SSR `redirect("/login")` | Cross-zone navigation back to `main-app` |

### Server Actions behind `main-app` Rewrites
`apps/scribadoo/app/actions/*` executes Server Actions when the user's browser origin is `localhost:3000` (or your production domain) while the action runs on `scribadoo` (`:3001`). `apps/scribadoo/next.config.ts` sets `experimental.serverActions.allowedOrigins` to allow `localhost:3000` and any comma-separated hosts in `ALLOWED_ORIGINS`.

---

## 5. Cross-Zone Session & State Sharing

Because both zones are served under the **same origin** (`localhost:3000` / `yourdomain.com`):
- **Supabase Session Cookies:** Stored on the single origin and refreshed in `proxy.ts` on both `main-app` and `scribadoo`, so signing in on `main-app` (`/login`) immediately authenticates SSR and client requests in `scribadoo` (`/dashboard`, `/batches`, etc.).
- **In-Memory React Context:** `DashboardProvider` lives only in `apps/scribadoo` and persists across all soft-navigated teacher workspace pages (`/dashboard`, `/batches`, `/attendance`, `/students`, `/fees`).
