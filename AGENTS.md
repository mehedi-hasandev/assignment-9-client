<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# assignment-9-client

Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + shadcn/ui. Single package, no monorepo. This repo is the **frontend only** — all real data comes from an external backend API (not in this repo). Entry: `app/layout.tsx` → `app/page.tsx`.

## Commands

```bash
npm run dev        # dev server
npm run build      # production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
npm run format     # prettier --write "**/*.{ts,tsx}" — run before finishing
```

There is no test runner and no CI (no `.github/` workflows). Verify with `npm run format && npm run lint && npm run typecheck && npm run build`. Verified: typecheck/lint/build pass without env vars, MongoDB, or the backend running — the module-scope throw in `lib/auth.ts` only fires at request time.

## Architecture

- **Backend proxy**: client code calls `backendRequest(path, init)` (`lib/client-api.ts`) → `/api/backend/<path>` → `lib/backend-proxy.ts` → the external backend at `SERVER_API_URL` (falls back to `http://localhost:5000`). Simpler proxies exist at `/api/tuitions` and `/api/student/*`; all funnel through `proxyBackendRequest`. Server components fetch the backend directly, forwarding the cookie (`lib/tutor-data.ts` is the template).
- **Proxy handles auth/errors itself**: requires a better-auth session (exception: `GET tuitions` is public), enforces `admin` on selected user/payment/approval paths, and requires a matching `Origin` on non-GET. It returns 401/403/502 — don't reimplement that logic in components.
- **Auth**: better-auth with the MongoDB adapter — `lib/auth.ts` (server config; user has extra fields `role` (student|tutor|admin), `phoneNumber`, `bio`, `plan` (free|pro)), `lib/auth-client.ts`, route `app/api/auth/[...all]/route.ts`. Server-side guards: `requireDashboardRole`/`getDashboardUser` in `lib/dashboard-access.ts`. Client-side: `AuthProvider`/`useAuth` in `hooks/use-auth.tsx` (mounted in `app/layout.tsx`); `useAuth` throws outside the provider.
- **Role dashboards**: student → `/dashboard/students` (**plural**), tutor → `/dashboard/tutor`, admin → `/dashboard/admin`; `/dashboard` redirects by role, and `app/dashboard/student/` (singular) is just a legacy redirect. Auth pages live in `app/(auth)/` route group → `/sign-in`, `/sign-up` (no `/auth/` prefix).
- **Payments**: checkout is created/verified server-side via backend `payments/*` endpoints (`lib/payments.ts`); it validates the returned URL is `https://checkout.stripe.com`.
- **Boundary validation convention**: every API response is parsed with `isApiRecord` + explicit shape checks in `lib/*.ts` / `hooks/*.ts`, and errors surface as `BackendRequestError.message` (or `error`/`message` from the payload). Follow that pattern for new endpoints instead of trusting `any`.

## Environment

- `.env*` is gitignored; `.env` holds server-side keys (`MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `SERVER_API_URL`). Configure `IMGBB_API_KEY` in `.env.local` for the authenticated server-side upload route used by profile photos and tuition banners.
- `lib/auth.ts` throws at import time if `MONGODB_URI` is missing, so any page/route importing it fails at **request** time — create `.env` before using `npm run dev`.
- Full local stack = backend on `SERVER_API_URL` + MongoDB. Without the backend the pages render, but API calls return 502.

## Toolchain quirks

- **Next.js docs are bundled**: read `node_modules/next/dist/docs/` before writing Next.js code — this Next version may differ from your training data (see block above).
- **shadcn style is `base-nova`** (`components.json`): UI primitives come from `@base-ui/react`, **not Radix**. E.g. `components/ui/button.tsx` wraps `@base-ui/react/button`. Don't add Radix imports.
- **`cn` is an npm package** (`cn` in dependencies), re-exported by `lib/utils.ts`. shadcn components import it directly: `import { cn } from "cn"`.
- **`mongobd` in dependencies is an npm security placeholder** (`0.0.1-security.0`) — import `mongodb`, never `mongobd`.
- **Tailwind v4 has no `tailwind.config`**: theme tokens live in `app/globals.css` (`@theme inline` + CSS variables, `@import "shadcn/tailwind.css"`). Dark mode is the `.dark` class variant (`next-themes` with `attribute="class"`).
- **Prettier**: no semicolons, double quotes, `prettier-plugin-tailwindcss` sorts class names (reads `app/globals.css`). `npm run format` is part of the normal edit loop.
- **Path alias**: `@/*` maps to the repo root (`@/components/...`, `@/lib/...`).

## Conventions

- Add shadcn components with `npx shadcn@latest add <name>` (see `README.md`); they land in `components/ui/` (only `button.tsx` exists so far).
- New UI in `components/`, hooks in `hooks/` (auth context + data-fetch hooks), helpers/API shapes in `lib/`.
- `CLAUDE.md` just imports this file (`@AGENTS.md`); keep them in sync by editing only this file.
