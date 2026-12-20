# PixelMart

Full-stack digital product marketplace (monorepo).

- `apps/client` — Next.js (App Router) + shadcn/ui + Better Auth
- `apps/server` — Express + MongoDB

## Setup (Step 1)

Install everything once, from this folder:

```bash
npm install
```

Copy the env examples and fill in your own values:

```bash
# Windows (PowerShell)
Copy-Item apps\server\.env.example apps\server\.env
Copy-Item apps\client\.env.example apps\client\.env.local
```

```bash
# macOS/Linux
cp apps/server/.env.example apps/server/.env
cp apps/client/.env.example apps/client/.env.local
```

## Run

Terminal 1 — server (http://localhost:5000):

```bash
npm run dev:server
```

Terminal 2 — client (http://localhost:3000):

```bash
npm run dev:client
```

Check the server: open http://localhost:5000/api/health — you should see
`{ "status": "ok", ... }`.

## Design

Colors, fonts, spacing and card design come from `pixelmart-design.html`.
Exact colors live in `apps/client/src/app/globals.css` and are exposed in
`apps/client/tailwind.config.ts`. Fonts: Plus Jakarta Sans + IBM Plex Mono.

## Rules for this project

- New users are always `buyer` by default. Users can never give themselves
  the `admin` or `seller` role.
- Search, filter, sorting and pagination happen on the server (Express +
  MongoDB), not only on the client.
- Secrets come from `.env` files only — never hardcode them.
