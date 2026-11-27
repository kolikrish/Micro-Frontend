# Shared Supabase Auth Package (`@repo/supabase`)

Internal workspace package providing shared Supabase clients, session middleware, and React user context across `apps/main-app` and `apps/scribadoo`.

## Exports

- `@repo/supabase` ([src/index.ts](./src/index.ts)) — `UserProvider`, `useUser`, `UserProfile`, `getSupabaseConfig`, `requireSupabaseConfig`
- `@repo/supabase/client` ([src/client.ts](./src/client.ts)) — Browser Supabase client
- `@repo/supabase/server` ([src/server.ts](./src/server.ts)) — Server Supabase client (`cookies()` + `connection()`)
- `@repo/supabase/middleware` ([src/middleware.ts](./src/middleware.ts)) — `updateSession()` helper for `proxy.ts`
