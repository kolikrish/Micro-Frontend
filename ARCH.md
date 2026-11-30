# Architecture Guide (`ARCH.md`)

This document describes the **Next.js Multi-Zones** architecture used to split **Scribadoo** into two independently built applications (`main-app` and `scribadoo`) sharing `@repo/ui` and `@repo/local-db` under a single browser origin.

---

## 1. Zone Split & Request Flow

Users interact with a single origin (`http://localhost:3000`). `main-app` serves public/auth pages directly and proxies all teacher workspace routes and static chunks to `scribadoo`:

```mermaid
flowchart LR
    B["Browser (Single Origin :3000)"] --> M["main-app (:3000)"]
    M -->|"/, /login, /privacy, /terms, /_next/*"| Pub["main-app (Public & Auth Zone)"]
    M -->|"/dashboard*, /batches*, /attendance*, /students*, /fees*"| Sc["scribadoo (:3001) via rewrites()"]
    M -->|"/scribadoo-static/:path+"| ScS["scribadoo (:3001) Static Assets"]
```

---

## 2. Why Split Scribadoo This Way?

1. **Bundle Isolation:**
   - `main-app` carries GSAP + Lenis for landing animations without shipping them to the daily teacher dashboard.
   - `scribadoo` carries Recharts and workspace CRUD views without slowing down the marketing landing page or `/login`.
2. **Clean URLs without a Prefix:**
   - `scribadoo` uses `assetPrefix: "/scribadoo-static"` **without** `basePath`, so workspace routes stay clean (`/dashboard`, `/batches`, `/attendance`, `/students`, `/fees`) while Next.js static chunks remain namespaced under `/scribadoo-static/_next/...`.

---

## 3. Shared Workspace Packages

### `@repo/ui` (`packages/ui`)
Shared React UI primitives and layout components used across zones:
- `ThemeProvider`, `ThemeToggle`, `SiteFooter`, `LoadingSpinner`, `PageLoadingFallback`
- `StatusBadge`, `SearchBar`, `StudentAvatar`, `ViewModeToggle`, `BatchFilterDropdown`
- Both apps include `@source "../../../packages/ui/src";` in `app/globals.css` so Tailwind CSS v4 compiles all utility classes used inside `@repo/ui`.

### `@repo/local-db` (`packages/local-db`)
Shared browser persistence and local session layer:
- **Local Session (`localStorage`):** `UserProvider`, `useUser`, `createLocalSession`, `clearLocalSession`, and `FIXED_USER_ID` (`"scribadoo-local-user"`).
- **IndexedDB Stores (`scribadoo_local_db`):** `profiles`, `batches`, `students`, `enrollments`, `attendance_records`, `fee_records`, `payment_transactions`, and `meta`.
- **First-Use Seeding:** Automatically seeds sample batches, students, enrollments, attendance, fee records, and payment transactions once per workspace.
- **Reactive Updates:** Writes emit `scribadoo-db-change` events and `BroadcastChannel` messages (`useDataVersion()`, `subscribeDataChanges`) so `DashboardContext` and all workspace pages re-render immediately after mutations.

---

## 4. Navigation & Auth Across Zones

| Navigation | Component / Mechanism | Behavior |
| :--- | :--- | :--- |
| `/` ↔ `/login` ↔ `/privacy` ↔ `/terms` | `next/link` (`<Link>`) | Soft navigation inside `main-app` |
| `/dashboard` ↔ `/batches` ↔ `/attendance` ↔ `/students` ↔ `/fees` | `next/link` (`<Link>`) | Soft navigation inside `scribadoo` |
| `/` → `/dashboard` or `/batches` | `<a href="...">` (`PointerFillLink` auto-detects cross-zone paths) | Hard cross-zone navigation into `scribadoo` |
| Local sign-in → `/batches` | `window.location.assign("/batches")` | Cross-zone navigation into `scribadoo` |
| `signOut()` or unauthenticated check → `/login` | `window.location.assign("/login")` | Cross-zone navigation back to `main-app` |

---

## 5. Cross-Zone Browser State Sharing

Because both zones are served under the **same origin** (`http://localhost:3000`):
- **`localStorage` (`scribadoo_session`)** is shared seamlessly across `main-app` (`/`, `/login`) and `scribadoo` (`/dashboard`, `/batches`, `/attendance`, `/students`, `/fees`).
- **IndexedDB (`scribadoo_local_db`)** is shared across both zones on the same origin, with every record scoped by `teacher_id` (`FIXED_USER_ID`).
