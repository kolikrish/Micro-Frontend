# Scribadoo — Micro-Frontend Multi-Zones Monorepo

A **Next.js 16 Multi-Zones** micro-frontend monorepo managed with **pnpm workspaces**, splitting **Scribadoo** (Tuition Attendance & Fee Management) into two independent Next.js applications behind a single origin (`http://localhost:3000`). All session state and application data persist locally in the browser using `localStorage` and `IndexedDB` via shared workspace packages (`@repo/local-db` and `@repo/ui`).

- **Architecture & Data Flow:** See [ARCH.md](./ARCH.md)
- **Implementation Summary:** See [Notes.md](./Notes.md)

---

## Workspace Structure

```text
.
├── apps/
│   ├── main-app/               # Public & Login zone (port 3000): /, /login, /privacy, /terms + zone rewrites
│   └── scribadoo/              # Teacher Workspace zone (port 3001): /dashboard, /batches, /attendance, /students, /fees
├── packages/
│   ├── local-db/               # Browser IndexedDB + localStorage session package (@repo/local-db)
│   │   └── src/
│   │       ├── user-context.tsx  # Local session provider, createLocalSession(), signOut()
│   │       ├── idb.ts            # IndexedDB schema (scribadoo_local_db), first-use seeding, BroadcastChannel sync
│   │       ├── repository.ts     # Client-side queries & CRUD for batches, students, attendance, fees
│   │       ├── hooks.ts          # useDataVersion() reactive hook
│   │       └── types.ts          # Shared domain & storage TypeScript interfaces
│   └── ui/                     # Shared React UI primitives & theme components (@repo/ui)
├── package.json                # Root scripts (dev, build, start, lint)
├── pnpm-workspace.yaml         # Workspace globs (apps/*, packages/*)
└── pnpm-lock.yaml              # Shared dependency lockfile
```

### Tech Stack

| Layer | Version / Tool |
| :--- | :--- |
| Package Manager | `pnpm` (workspaces) |
| Framework | Next.js `16.4.6` (App Router + Turbopack, `cacheComponents`, `partialPrefetching`) |
| UI Library | React `19.3.0` |
| Local Persistence & Auth | Browser `IndexedDB` + `localStorage` (`@repo/local-db`) |
| Styling | Tailwind CSS `4.3.3` via `@tailwindcss/turbopack` |
| App-Specific Libraries | `main-app`: `gsap`, `lenis`, `lucide-react` · `scribadoo`: `recharts`, `next-themes`, `lucide-react` |
| Language & Linting | TypeScript `^5`, ESLint `^9` (`eslint-config-next`) |

---

## Prerequisites

- **Node.js** `>= 20`
- **pnpm** (`corepack enable` or `npm install -g pnpm`)

---

## Installation

Install workspace dependencies from the repository root:

```bash
pnpm install
```

No external backend, database server, OAuth setup, or `.env` files are required.

---

## Running Locally

### Development Mode

Start **both** zones in parallel from the repository root:

```bash
pnpm dev
```

- `main-app` runs on **http://localhost:3000**
- `scribadoo` runs on **http://localhost:3001**

Always open **[http://localhost:3000](http://localhost:3000)** in your browser so `main-app` serves the landing and login routes directly and proxies `/dashboard`, `/batches`, `/attendance`, `/students`, `/fees`, and `/scribadoo-static/*` to `scribadoo` on the same origin.

To start a single zone on its own:

```bash
pnpm --filter main-app dev
pnpm --filter scribadoo dev
```

### Production Build & Start

```bash
pnpm build
pnpm start
```

### Typechecking & Linting

```bash
pnpm --filter main-app exec tsc --noEmit
pnpm --filter scribadoo exec tsc --noEmit
pnpm lint
```

---

## Local Sign-In & Browser Data

1. Open **[http://localhost:3000/login](http://localhost:3000/login)**.
2. Enter any name/email or click the **demo sign-in** button — no password or external identity provider is checked.
3. A simulated session (`scribadoo_session` for `scribadoo-local-user`) is saved in `localStorage`, and you are redirected to `/batches`.
4. On first load, `@repo/local-db` automatically seeds starter batches, students, enrollments, attendance records, fee records, and payment transactions into `IndexedDB` (`scribadoo_local_db`). Changes persist across reloads and stay synchronized across open tabs via `BroadcastChannel`.
5. To reset all local workspace data, clear `scribadoo_session` from `localStorage` and delete `scribadoo_local_db` in your browser DevTools (**Application → Storage**).

---

## Routes

All user-facing URLs are served through `http://localhost:3000`:

| Path | Zone | Purpose |
| :--- | :--- | :--- |
| `/` | `main-app` | Scribadoo marketing landing page |
| `/login` | `main-app` | Local workspace sign-in & demo account setup |
| `/privacy`, `/terms` | `main-app` | Privacy policy and terms of service |
| `/robots.txt`, `/sitemap.xml` | `main-app` | Generated SEO metadata routes |
| `/dashboard` | `scribadoo` (proxied) | Executive KPIs, today's timeline, analytics charts & action queue |
| `/batches` | `scribadoo` (proxied) | Batch creation, editing & management |
| `/attendance` | `scribadoo` (proxied) | Daily batch roll call |
| `/students`, `/students/[id]` | `scribadoo` (proxied) | Student directory, enrollments, attendance & payment history |
| `/fees` | `scribadoo` (proxied) | Monthly fee ledger, bulk collection & receipts |
| `/scribadoo-static/_next/*` | `scribadoo` (proxied) | Namespaced static JS/CSS bundles for `scribadoo` |
