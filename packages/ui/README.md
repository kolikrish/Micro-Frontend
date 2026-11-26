# Shared UI Package (`@repo/ui`)

Internal workspace package providing shared React UI components across all Next.js zones (`main-app` and `blog-app`).

## Exports

Defined in [src/index.ts](./src/index.ts):

- `Navbar` ([src/components/Navbar.tsx](./src/components/Navbar.tsx)) — Shared top navigation bar rendered in each zone's `app/layout.tsx`. Uses standard `<a>` links for `/`, `/about`, and `/blog` so cross-zone navigation triggers full document navigation cleanly.
- `Button` ([src/components/Button.tsx](./src/components/Button.tsx)) — Reusable styled button component.

## Usage in Apps

1. Add `"@repo/ui": "workspace:*"` to the app's `package.json`.
2. Add `transpilePackages: ["@repo/ui"]` in the app's `next.config.ts`.
3. Include `@source "../../../packages/ui/src";` in the app's `app/globals.css` so Tailwind CSS v4 generates styles for classes used in `@repo/ui`.
4. Import components using named imports:

   ```tsx
   import { Navbar, Button } from "@repo/ui";
   ```
