# Architecture Guide (`ARCH.md`)

This document describes the **Next.js Multi-Zones** architecture used to run **Scribadoo** as two independently built Next.js applications (`main-app` and `scribadoo`) unified under a single browser origin (`http://localhost:3000`), backed by `@repo/ui` and browser-local persistence in `@repo/local-db`.

---

## 1. Zone Split & Request Flow

All browser traffic hits **`main-app` (`:3000`)**. `main-app` renders public, legal, and local login routes directly and proxies workspace routes and `scribadoo`'s namespaced static assets to **`scribadoo` (`:3001`)** via `rewrites()`:

```mermaid
flowchart LR
    B["Browser (Single Origin :3000)"] --> M["main-app (:3000)"]
    M -->|"/, /login, /privacy, /terms, /robots.txt, /sitemap.xml, /_next/*"| Pub["main-app (Public & Login Zone)"]
    M -->|"/dashboard*, /batches*, /attendance*, /students*, /fees*"| Sc["scribadoo (:3001) via rewrites()"]
    M -->|"/scribadoo-static/:path+"| ScS["scribadoo (:3001) Static Assets"]
```

### Zone Configurations

| App | Port | Key `next.config.ts` Settings | Owned Routes |
| :--- | :--- | :--- | :--- |
| **`main-app`** | `3000` | `transpilePackages: ["@repo/ui", "@repo/local-db"]`, `cacheComponents: true`, `partialPrefetching: true`, `rewrites()` to `http://localhost:3001` | `/`, `/login`, `/privacy`, `/terms`, `/robots.ts`, `/sitemap.ts` |
| **`scribadoo`** | `3001` | `assetPrefix: "/scribadoo-static"` (no `basePath`), `transpilePackages: ["@repo/ui", "@repo/local-db"]`, `cacheComponents: true`, `partialPrefetching: true` | `/dashboard`, `/batches`, `/attendance`, `/students`, `/students/[id]`, `/fees` (plus root fallback `/`) |

Both apps configure `turbopack.root` to the monorepo root (`../..`) and load Tailwind CSS v4 via `@tailwindcss/turbopack`.

---

## 2. Why Split Scribadoo This Way?

1. **Bundle Isolation:**
   - `main-app` bundles `gsap` and `lenis` for the landing page without shipping animation runtime code to the teacher workspace.
   - `scribadoo` bundles `recharts`, `next-themes`, and full workspace views without bloating the landing or `/login` routes.
2. **Clean Workspace URLs Without `basePath`:**
   - Setting `assetPrefix: "/scribadoo-static"` without `basePath` keeps workspace routes concise (`/dashboard`, `/batches`, `/attendance`, `/students`, `/fees`) while keeping `scribadoo`'s `/_next/*` chunks isolated from `main-app`.
3. **100% Client-Local Execution:**
   - No backend database, OAuth provider, `proxy.ts` middleware, or Next.js Server Actions exist in the current architecture. Every page in `scribadoo` runs as a Client Component reading directly from browser storage.

---

## 3. Shared Workspace Packages

### `@repo/local-db` (`packages/local-db`)

Shared local authentication state and browser-only persistence layer used by both apps:

- **`user-context.tsx` (`localStorage` Session):**
  - Stores the simulated session under `SESSION_KEY = "scribadoo_session"` using `FIXED_USER_ID = "scribadoo-local-user"`.
  - Exports `UserProvider`, `useUser()`, `getLocalSession()`, `createLocalSession(email, fullName)`, and `clearLocalSession()`.
  - `signOut()` clears `localStorage` and navigates cross-zone to `/login`.
  - Emits `"scribadoo-session-change"` within the current tab and syncs cross-tab changes via the `storage` event.
- **`idb.ts` (`IndexedDB` Storage & Live Sync):**
  - Opens `scribadoo_local_db` (`DB_VERSION = 1`) with 8 object stores: `profiles`, `batches`, `students`, `enrollments`, `attendance_records`, `fee_records`, `payment_transactions`, and `meta`.
  - Scopes workspace records with a `teacher_id` index (plus `batch_id` / `student_id` indexes on `enrollments`, attendance, and fees).
  - Runs `ensureSeededForTeacher()` on first use to populate starter batches, students, enrollments, attendance records, fee records, and payment transactions for `FIXED_USER_ID`.
  - Emits `"scribadoo-db-change"` on `window` and posts to `BroadcastChannel("scribadoo_db_sync")` after every mutation (`notifyDataChange()` / `subscribeDataChanges()`).
- **`repository.ts` & `hooks.ts`:**
  - Exposes typed async helpers for batches, students, enrollments, attendance, fees, payments, and executive dashboard analytics, plus `useDataVersion()` to trigger component reloads on writes.

### `@repo/ui` (`packages/ui`)

Shared UI primitives and layout components used across zones:
- **Theme & Layout:** `ThemeProvider`, `ThemeToggle`, `SiteFooter`
- **Feedback:** `LoadingSpinner`, `PageLoadingFallback`
- **Data Display & Controls:** `StatusBadge` (+ `StatusType`), `SearchBar`, `StudentAvatar`, `ViewModeToggle`, `BatchFilterDropdown`

Both apps include `@source "../../../packages/ui/src";` in `app/globals.css` so Tailwind CSS v4 generates utility classes referenced inside `packages/ui/src/`.

---

## 4. Client Auth Gate & Reactive Data Flow

Because there is no server-side session cookie or middleware, authentication checks and database queries run inside the browser:

1. Root layouts in both `apps/main-app/app/layout.tsx` and `apps/scribadoo/app/layout.tsx` wrap the React tree in `UserProvider`.
2. Each route page in `apps/scribadoo` (`/dashboard`, `/batches`, `/attendance`, `/students`, `/students/[id]`, `/fees`):
   - Calls `useUser()`. When `!authLoading && !user`, it redirects via `window.location.assign("/login")` and renders `<PageLoadingFallback />` while resolving.
   - Subscribes to `useDataVersion()` (and `DashboardProvider` subscribes to `subscribeDataChanges`) so any batch, student, attendance, or payment write immediately refreshes affected views across components and open tabs.
   - Displays `<LoadingSpinner />` while initial `IndexedDB` reads complete, and wraps `useSearchParams()` / dynamic parameter readers in `<Suspense>` boundaries.

---

## 5. Cross-Zone Navigation & Shared Origin State

Because `main-app` proxies `scribadoo` under `http://localhost:3000`, both zones share the same browser origin and therefore share the exact same `localStorage` (`scribadoo_session`) and `IndexedDB` (`scribadoo_local_db`) instances.

| Transition | Mechanism | Behavior |
| :--- | :--- | :--- |
| `/` ↔ `/login` ↔ `/privacy` ↔ `/terms` | `next/link` (`<Link>`) | Soft navigation inside `main-app` |
| `/dashboard` ↔ `/batches` ↔ `/attendance` ↔ `/students` ↔ `/fees` | `next/link` (`<Link>`) | Soft navigation inside `scribadoo` |
| `/` → `/dashboard` or `/batches` | `<a href="...">` (`PointerFillLink` switches external/cross-zone links away from `<Link>`) | Hard browser navigation from `main-app` into `scribadoo` |
| Local sign-in or demo login → `/batches` | `window.location.assign("/batches")` | Cross-zone redirect into `scribadoo` |
| `signOut()` or unauthenticated page guard → `/login` | `window.location.assign("/login")` | Cross-zone redirect back to `main-app` |
