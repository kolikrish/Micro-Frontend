# Shared UI Package (`@repo/ui`)

Internal workspace package providing shared UI components across `apps/main-app` and `apps/scribadoo`.

## Exports

Defined in [src/index.ts](./src/index.ts):

- `ThemeProvider`, `ThemeToggle`
- `SiteFooter`
- `LoadingSpinner`, `PageLoadingFallback`
- `StatusBadge`, `StatusType`
- `SearchBar`
- `StudentAvatar`, `getInitials`
- `ViewModeToggle`
- `BatchFilterDropdown`

## Usage in Apps

1. Add `"@repo/ui": "workspace:*"` to the app's `package.json`.
2. Add `"@repo/ui"` to `transpilePackages` in `next.config.ts`.
3. Include `@source "../../../packages/ui/src";` in `app/globals.css` so Tailwind CSS v4 compiles classes used in `@repo/ui`.
