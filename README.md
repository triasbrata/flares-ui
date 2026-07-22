# flares-ui

Dashboard for managing [Flares](https://github.com/triasbrata/flares) deployments — a single-project Supabase replacement built on Cloudflare (Workers + D1).

Flares is single-project by design: one deployed Flares service serves exactly one project. This dashboard is the management surface — the equivalent of Supabase Studio — and can register **multiple Flares deployments** and switch between them (like workspaces). The backend registry lives client-side (localStorage); each entry is a deployment origin plus its `ANON_KEY` (and optionally `SERVICE_ROLE_KEY` for admin endpoints).

## Stack

- [TanStack Start](https://tanstack.com/start) (React, file-based routes, SSR)
- Cloudflare Workers via [`@cloudflare/vite-plugin`](https://developers.cloudflare.com/workers/vite-plugin/)
- Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com) (new-york / zinc)
- [zustand](https://zustand.docs.pmnd.rs) persisted store (backend registry)
- [`@supabase/supabase-js`](https://supabase.com/docs/reference/javascript) as the API client against a Flares deployment

## Commands

```sh
bun install          # install dependencies
bun run dev          # vite dev on http://localhost:3000
bun run typecheck    # tsc --noEmit
bun run build        # vite build (client + SSR worker)
bun run deploy       # vite build && wrangler deploy
```

Optional: copy `.env.example` to `.env` and set `VITE_API_BASE` / `VITE_ANON_KEY` to seed a default deployment; otherwise register one in the UI.

## Layout

```
src/routes/       file-based routes (TanStack Start)
src/components/   app components (+ ui/ for shadcn)
src/hooks/        reactive selectors (use-active-backend, …)
src/lib/          store (backend registry), api client, utils
src/styles/       Tailwind v4 + shadcn tokens
```

## Planned scope

- **Auth**: users, sessions, MFA factors, OAuth providers, email/SMS settings
- **Database**: D1 tables, rows, migrations (as the Flares surface grows)
- **Settings**: API keys, JWT/JWKS, rate limits
