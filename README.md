# Scribadoo — Micro-Frontend Multi-Zones Monorepo

A **Next.js Multi-Zones** micro-frontend monorepo managed with **pnpm workspaces**, splitting **Scribadoo** (Tuition Attendance & Fee Management) into two independent Next.js zones served behind a single origin (`http://localhost:3000`), backed by shared UI (`@repo/ui`) and browser-local storage (`@repo/local-db`) workspace packages.

- **Architecture & Data Flow:** See [ARCH.md](./ARCH.md)
- **Implementation Breakdown:** See [Notes.md](./Notes.md)

---

## Workspace Structure

```text
.
├── apps/
│   ├── main-app/          # Public & Auth zone (port 3000): /, /login, /privacy, /terms + proxy rewrites
│   └── scribadoo/         # Teacher Workspace zone (port 3001): /dashboard, /batches, /attendance, /students, /fees
├── packages/
│   ├── ui/                # Shared UI package (@repo/ui): ThemeProvider, ThemeToggle, SiteFooter, SearchBar, etc.
│   └── local-db/          # Shared IndexedDB data layer & localStorage session provider (@repo/local-db)
├── package.json           # Root workspace scripts (dev, build, start, lint)
├── pnpm-workspace.yaml    # Workspace definition (apps/*, packages/*)
└── pnpm-lock.yaml         # Shared lockfile
```

### Tech Stack

| Layer | Version / Tool |
| :--- | :--- |
| Package Manager | `pnpm` (workspaces) |
| Framework | Next.js `16.4.6` (App Router + Turbopack) |
| UI Library | React `19.3.0` |
| Persistence & Session | Browser `IndexedDB` + `localStorage` (`@repo/local-db`) |
| Styling | Tailwind CSS `4.3.3` via `@tailwindcss/turbopack` |
| Charts & Motion | `recharts`, `gsap`, `lenis`, `lucide-react`, `next-themes` |
| Language | TypeScript `^5` |
| Linting | ESLint `^9` (`eslint-config-next`) |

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

No external database, auth provider, or environment variables are required.

---

## Running Locally

### Development Mode

Start **both** zones in parallel from the repository root:

```bash
pnpm dev
```

- `main-app` starts on **http://localhost:3000**
- `scribadoo` starts on **http://localhost:3001**

Always open **[http://localhost:3000](http://localhost:3000)** in your browser so `main-app` serves public/auth routes directly and proxies `/dashboard`, `/batches`, `/attendance`, `/students`, `/fees`, and `/scribadoo-static/*` to `scribadoo`.

To run a single zone individually:

```bash
pnpm --filter main-app dev
pnpm --filter scribadoo dev
```

### Production Build & Start (Local)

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

## Routes

All user-facing routes are accessed through `main-app`:

| Path | Served By | Notes |
| :--- | :--- | :--- |
| `/` | `main-app` | Scribadoo landing page |
| `/login` | `main-app` | Local workspace sign-in & demo account setup |
| `/privacy`, `/terms` | `main-app` | Legal pages |
| `/dashboard` | `scribadoo` (proxied) | Executive teacher dashboard |
| `/batches` | `scribadoo` (proxied) | Batch management |
| `/attendance` | `scribadoo` (proxied) | Daily roll call |
| `/students`, `/students/[id]` | `scribadoo` (proxied) | Student directory & profiles |
| `/fees` | `scribadoo` (proxied) | Monthly fee ledger & receipts |
| `/scribadoo-static/_next/*` | `scribadoo` (proxied) | Namespaced static JS/CSS chunks for `scribadoo` |
