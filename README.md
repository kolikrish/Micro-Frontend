# Scribadoo — Micro-Frontend Multi-Zones Monorepo

A **Next.js Multi-Zones** micro-frontend monorepo managed with **pnpm workspaces**, splitting **Scribadoo** (Tuition Attendance & Fee Management) into two independent Next.js zones served behind a single origin (`http://localhost:3000`), backed by shared UI (`@repo/ui`) and Supabase auth (`@repo/supabase`) workspace packages.

- **Architecture & Data Flow:** See [ARCH.md](./ARCH.md)
- **Step-by-Step Implementation Breakdown:** See [Notes.md](./Notes.md)

---

## Workspace Structure

```text
.
├── apps/
│   ├── main-app/          # Public & Auth zone (port 3000): /, /login, /auth/*, /privacy, /terms + proxy rewrites
│   └── scribadoo/         # Teacher Workspace zone (port 3001): /dashboard, /batches, /attendance, /students, /fees
├── packages/
│   ├── ui/                # Shared UI package (@repo/ui): ThemeProvider, ThemeToggle, SiteFooter, SearchBar, etc.
│   └── supabase/          # Shared Supabase SSR/browser/middleware & UserProvider (@repo/supabase)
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
| Backend / Auth | Supabase (`@supabase/ssr`, `@supabase/supabase-js`) |
| Styling | Tailwind CSS `4.3.3` via `@tailwindcss/turbopack` |
| Charts & Motion | `recharts`, `gsap`, `lenis`, `lucide-react`, `next-themes` |
| Language | TypeScript `^5` |
| Linting | ESLint `^9` (`eslint-config-next`) |

---

## Prerequisites

- **Node.js** `>= 20`
- **pnpm** (`corepack enable` or `npm install -g pnpm`)
- A **Supabase** project (URL + Anon/Publishable Key)

---

## Installation & Environment Setup

1. Install workspace dependencies from the repository root:

   ```bash
   pnpm install
   ```

2. Create `.env.local` in **both** apps using their `.env.example` templates:

   - `apps/main-app/.env.local` (from [apps/main-app/.env.example](./apps/main-app/.env.example)):
     ```env
     NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
     SCRIBADOO_DOMAIN=http://localhost:3001
     ```
   - `apps/scribadoo/.env.local` (from [apps/scribadoo/.env.example](./apps/scribadoo/.env.example)):
     ```env
     NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
     ALLOWED_ORIGINS=localhost:3000
     ```

3. In your **Supabase Dashboard → Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` (and your production `/auth/callback` URL) to **Redirect URLs**.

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
| `/` | `main-app` | Scribadoo marketing landing page |
| `/login` | `main-app` | Teacher email/password & Google sign-in |
| `/auth/callback` | `main-app` | Supabase OAuth callback |
| `/privacy`, `/terms` | `main-app` | Legal pages |
| `/dashboard` | `scribadoo` (proxied) | Executive teacher dashboard |
| `/batches` | `scribadoo` (proxied) | Batch management |
| `/attendance` | `scribadoo` (proxied) | Daily roll call |
| `/students`, `/students/[id]` | `scribadoo` (proxied) | Student directory & profiles |
| `/fees` | `scribadoo` (proxied) | Monthly fee ledger & receipts |
| `/scribadoo-static/_next/*` | `scribadoo` (proxied) | Namespaced static JS/CSS chunks for `scribadoo` |

---

## Environment Variables

| App | Variable | Default | Description |
| :--- | :--- | :--- | :--- |
| Both | `NEXT_PUBLIC_SUPABASE_URL` | — | Supabase project URL |
| Both | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | — | Supabase anon/publishable key |
| `main-app` | `SCRIBADOO_DOMAIN` | `http://localhost:3001` | Origin URL of `scribadoo` zone (no trailing slash). Captured at **build time** by `rewrites()`. |
| `scribadoo` | `ALLOWED_ORIGINS` | `localhost:3000` | Comma-separated hostnames allowed for Server Actions (`experimental.serverActions.allowedOrigins`). |

---

## Deploying to Vercel (Monorepo)

Deploy **two independent Vercel projects** from this single Git repository:

1. **Deploy `scribadoo` first:**
   - Import the repo with **Root Directory:** `apps/scribadoo`.
   - Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `ALLOWED_ORIGINS=yourdomain.com,your-main-app.vercel.app`.
   - Copy its production URL (e.g. `https://your-scribadoo-app.vercel.app`) and ensure Vercel Deployment Protection does not block `main-app`'s server-side rewrites.
2. **Deploy `main-app`:**
   - Import the same repo with **Root Directory:** `apps/main-app`.
   - Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SCRIBADOO_DOMAIN=https://your-scribadoo-app.vercel.app` (no trailing slash; redeploy `main-app` if changed).
   - Attach your custom domain (`yourdomain.com`) to `main-app`.

---

## Deploying to AWS (Monorepo)

- **AWS Amplify Hosting:** Create two Amplify apps from the same repo (`appRoot: apps/scribadoo` and `appRoot: apps/main-app`) running `corepack enable && pnpm install --frozen-lockfile` from the workspace root and setting `SCRIBADOO_DOMAIN` on `main-app` plus `ALLOWED_ORIGINS` on `scribadoo`.
- **EC2 / ECS Fargate behind ALB or CloudFront:** Run `pnpm --filter main-app start` (`:3000`) and `pnpm --filter scribadoo start` (`:3001`) behind ALB listener rules / CloudFront behaviors routing `/dashboard*`, `/batches*`, `/attendance*`, `/students*`, `/fees*`, and `/scribadoo-static/*` directly to `scribadoo`, and `/*` to `main-app`.
