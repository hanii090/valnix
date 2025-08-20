# Local Supabase Setup

This project can run against a local Supabase stack for development and safer schema iteration.

## Prerequisites
- Docker running
- Supabase CLI installed: https://supabase.com/docs/guides/cli (macOS: `brew install supabase/tap/supabase`)

## One-time Init (if `.supabase/` not present)
```bash
npm run supabase:init
```

## Start Local Stack
Starts Postgres, Auth, Storage, Studio.
```bash
npm run supabase:start
```
On first start the CLI prints service URLs and anon/service keys. Copy them into `.env.local` overriding the hosted values while developing:
```
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-local-anon
SUPABASE_SERVICE_ROLE_KEY=your-local-service-role
```
(Values also in `./.supabase/config.toml` after start.)

Restart Next.js dev server after changing env vars.

## Apply Schema
The existing canonical schema is in `db/schema.sql`.
Push it into the local database:
```bash
supabase db reset --use-migra --db-url "postgres://postgres:postgres@localhost:54322/postgres" --file db/schema.sql
# Or using migrations once generated:
npm run supabase:db:push
```

## Creating a Migration From Current DB
If you changed `db/schema.sql` and want a structured migration:
```bash
npm run supabase:db:new
# edit the generated file in supabase/migrations/*
npm run supabase:db:push
```

## Viewing Studio
```bash
npm run supabase:studio
```
Studio runs (by default) at http://localhost:54323.

## Stopping
```bash
npm run supabase:stop
```

## Status
```bash
npm run supabase:status
```

## Notes
- The production env vars should remain in your Vercel project. Do not commit secrets from local stack.
- Local keys differ from hosted keys; keep them in `.env.local` only.
- RLS policies are defined inside `db/schema.sql`; confirm expected access with the local Auth session when testing.
