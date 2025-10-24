# KawanLapor

React + TypeScript + Tailwind app with mock local storage backend for rapid prototyping.

## Scripts

- dev: start Vite dev server
- build: type-check and build
- preview: preview build
 - deploy.sh: build and show example Supabase deploy command

## Notes

- Wallet connection is mocked. Replace `components/PhantomWallet.tsx` with Phantom SDK integration when ready.
- API calls use localStorage mock in `utils/api.ts`. Flip `USE_MOCK=false` and implement Supabase Edge Functions in `supabase/functions/server/` to go live.

## Backend (Supabase Edge Functions)

Endpoints prefix: `/make-server-54870fc4`

Routes:
- GET `/reports` — list all reports
- GET `/reports/:id` — single report
- POST `/reports` — create report
- POST `/verify` — verify report
- POST `/comments` — add comment
- GET `/activities` — recent activities
- GET `/leaderboard` — top reporters/verifiers

Implementation: `supabase/functions/server/index.tsx` using Hono + Deno KV.

Deploy example:
```bash
supabase functions deploy make-server-54870fc4 --project-ref <PROJECT_REF>
```
