# flares-ui

Dashboard for managing a [Flares](https://github.com/triasbrata/flares) deployment — a single-project Supabase replacement built on Cloudflare (Workers + D1).

Flares is single-project by design: one deployed Flares service serves exactly one project. This dashboard is the management surface for that deployment — the equivalent of Supabase Studio for a single project.

## Planned scope

- **Auth**: users, sessions, MFA factors, OAuth providers, email/SMS settings
- **Database**: D1 tables, rows, migrations (as the Flares surface grows)
- **Settings**: API keys (`ANON_KEY` / `SERVICE_ROLE_KEY`), JWT/JWKS, rate limits

## Status

Early scaffold — framework stack to be decided. UI will use shadcn/ui + Tailwind.
