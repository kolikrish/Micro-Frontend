# Micro-Frontend Multi-Zones Monorepo

A **Next.js Multi-Zones** micro-frontend monorepo managed with **pnpm workspaces**, combining two independent Next.js applications behind a single origin (`http://localhost:3000`) and sharing UI components through an internal workspace package.

- **Architecture & Data Flow:** See [ARCH.md](./ARCH.md)

---

## Workspace Structure

```text
.
├── apps/
│   ├── main-app/          # Host zone (port 3000): /, /about, and rewrites for /blog*
│   └── blog-app/          # Blog zone (port 3001): basePath /blog, assetPrefix /blog-static
├── packages/
│   └── ui/                # Shared UI package (@repo/ui): Navbar, Button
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
| Styling | Tailwind CSS `4.3.3` via `@tailwindcss/turbopack` |
| Language | TypeScript `^5` |
| Linting | ESLint `^9` (`eslint-config-next`) |

---

## Prerequisites

- **Node.js** `>= 20`
- **pnpm** (e.g., `corepack enable` or `npm install -g pnpm`)

---

## Installation

From the repository root:

```bash
pnpm install
```

---

## Running Locally

### Development Mode

Start **both** zones in parallel from the repository root:

```bash
pnpm dev
```

- `main-app` starts on **http://localhost:3000**
- `blog-app` starts on **http://localhost:3001**

Always open **[http://localhost:3000](http://localhost:3000)** in your browser so `main-app` serves `/` and `/about` directly and proxies `/blog`, `/blog/posts`, and `/blog-static/*` to `blog-app`.

To run a single zone individually:

```bash
pnpm --filter main-app dev
pnpm --filter blog-app dev
```

### Production Build & Start (Local)

```bash
# Build all apps
pnpm build

# Start both zones in production mode (main-app on :3000, blog-app on :3001)
pnpm start
```

### Linting & Typechecking

```bash
# Lint all apps
pnpm lint

# Typecheck each app
pnpm --filter main-app exec tsc --noEmit
pnpm --filter blog-app exec tsc --noEmit
```

---

## Routes

All user-facing routes are accessed through `main-app`:

| Path | Served By | Notes |
| :--- | :--- | :--- |
| `/` | `main-app` | Home page |
| `/about` | `main-app` | About page |
| `/blog` | `blog-app` (proxied) | Blog landing page |
| `/blog/posts` | `blog-app` (proxied) | Blog posts listing |
| `/blog-static/_next/*` | `blog-app` (proxied) | Prefixed static JS/CSS chunks for `blog-app` |

---

## Environment Variables

| App | Variable | Default | Description |
| :--- | :--- | :--- | :--- |
| `main-app` | `BLOG_DOMAIN` | `http://localhost:3001` | Origin URL of `blog-app` (no trailing slash). Used in `next.config.ts` `rewrites()` at **build time**. |

---

## Deploying to Vercel (Monorepo)

You deploy **two independent Vercel projects** from this single Git repository:

### 1. Deploy `blog-app` first
1. In Vercel, create a new project and import this repository.
2. Set **Root Directory** to `apps/blog-app`.
3. Keep the default Next.js framework preset (Vercel automatically detects `pnpm` at the monorepo root).
4. Deploy and copy its production URL (for example, `https://your-blog-app.vercel.app`).
   - *Note:* If you use **Vercel Deployment Protection** on preview/staging URLs, make sure `main-app`'s server-side rewrites are allowed to reach `blog-app` (or point `BLOG_DOMAIN` to a public/bypassed domain).
   - *Note:* If you add Next.js Server Actions to `blog-app`, add your primary domain to `experimental.serverActions.allowedOrigins` in `apps/blog-app/next.config.ts`.

### 2. Deploy `main-app`
1. In Vercel, create a second project and import the **same** repository.
2. Set **Root Directory** to `apps/main-app`.
3. Under **Settings → Environment Variables**, add:
   ```text
   BLOG_DOMAIN=https://your-blog-app.vercel.app
   ```
   *(No trailing slash. Because `rewrites()` is evaluated during `next build`, redeploy `main-app` whenever `BLOG_DOMAIN` changes.)*
4. Attach your primary custom domain (e.g., `yourdomain.com`) to the `main-app` Vercel project.

### 3. Verify Deployment
- Visit `https://yourdomain.com/` and `https://yourdomain.com/about` (`main-app`).
- Visit `https://yourdomain.com/blog` and `https://yourdomain.com/blog/posts` (`blog-app` proxied cleanly under the same domain).

---

## Deploying to AWS (Monorepo)

You can deploy this monorepo on AWS either with **AWS Amplify Hosting** (managed, similar to Vercel) or with **EC2 / ECS Fargate + ALB / CloudFront** (recommended when you want a dedicated reverse proxy without an extra hop through `main-app`).

### Option A: AWS Amplify Hosting (Two Amplify Apps from One Repo)

1. **Deploy `blog-app` first:**
   - In AWS Amplify Console, connect your GitHub repository and enable monorepo support (**App root:** `apps/blog-app`).
   - Ensure `pnpm` is installed in `preBuild` (`corepack enable`), install dependencies from the workspace root (`pnpm install --frozen-lockfile`), and build `blog-app`:
     ```yaml
     version: 1
     applications:
       - appRoot: apps/blog-app
         frontend:
           phases:
             preBuild:
               commands:
                 - corepack enable
                 - pnpm install --frozen-lockfile
             build:
               commands:
                 - pnpm --filter blog-app build
           artifacts:
             baseDirectory: .next
             files:
               - "**/*"
           cache:
             paths:
               - ../../node_modules/**/*
               - .next/cache/**/*
     ```
   - Copy the deployed `blog-app` URL (e.g., `https://main.<blog-app-id>.amplifyapp.com`).
2. **Deploy `main-app`:**
   - Connect the same GitHub repository as a second Amplify app with **App root:** `apps/main-app`.
   - Add environment variable `BLOG_DOMAIN=https://main.<blog-app-id>.amplifyapp.com` (no trailing slash) in Amplify **Environment variables** before building.
   - Use the same monorepo build spec (`pnpm --filter main-app build`), then attach your custom domain to `main-app`.
   - *(Note: If you add Server Actions to `blog-app`, set `experimental.serverActions.allowedOrigins` in `apps/blog-app/next.config.ts` to your primary domain.)*

### Option B: EC2 / ECS Fargate behind ALB or CloudFront (Direct Path Routing)

Running an **Application Load Balancer (ALB)** or **Amazon CloudFront** in front of both apps lets AWS route `/blog*` directly to `blog-app` without hopping through `main-app`:

1. **Build & Run Each Zone from the Monorepo Root:**
   - Install dependencies once at the repo root:
     ```bash
     corepack enable
     pnpm install --frozen-lockfile
     ```
   - Build and run each service/container independently:
     - **`main-app` (port `3000`):**
       ```bash
       pnpm --filter main-app build
       pnpm --filter main-app start
       ```
     - **`blog-app` (port `3001`):**
       ```bash
       pnpm --filter blog-app build
       pnpm --filter blog-app start
       ```
2. **Configure Path-Based Routing (ALB Listener Rules or CloudFront Behaviors):**
   - `/blog` → forward to `blog-app` target group (port `3001`)
   - `/blog/*` → forward to `blog-app` target group (port `3001`)
   - `/blog-static/*` → forward to `blog-app` target group (port `3001`)
   - Default (`/*`) → forward to `main-app` target group (port `3000`)
   *(If you prefer routing `/blog*` through `main-app` instead of ALB path rules, set `BLOG_DOMAIN` to `blog-app`'s internal/ALB URL at build time for `main-app`.)*
3. **Domain, HTTPS & Health Checks:**
   - Attach your ACM SSL certificate and custom domain (`yourdomain.com`) to the ALB HTTPS listener or CloudFront distribution.
   - Set health check paths to `/` for `main-app` and `/blog` for `blog-app`.
   - If using Server Actions in `blog-app`, configure `experimental.serverActions.allowedOrigins` in `apps/blog-app/next.config.ts` with `["yourdomain.com"]`.
