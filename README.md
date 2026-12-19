# Feastora — Client

**Luxury & Elegant Catering Service Management Platform — web frontend.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8)](https://tailwindcss.com)
[![shadcn/ui](https://img.shields.io/badge/shadcn/ui-radix-white)](https://ui.shadcn.com)

> **Live URL:** _to be added after deployment_ (see
> `feastora-docs/deployment-plan.md`)

---

## Purpose

Feastora connects customers with professional catering businesses: explore
catering packages, browse menus, request event bookings, pay securely **after**
the service is completed, and manage everything through role-based dashboards.
This repository is the **Next.js frontend**; the API lives in
[`feastora-server`](../feastora-server).

The project is the Feastora rebrand of the assignment
_"CaterPro – Catering Service Management Platform"_ — functionality is preserved
exactly.

## Status

**Stage 1 (foundation) complete.** Application features (auth, packages,
bookings, payments, dashboards, AI assistant) are implemented in later stages per
[`feastora-docs/development-roadmap.md`](../feastora-docs/development-roadmap.md).

**Implemented so far**

- Next.js 16 (App Router) + strict TypeScript scaffold
- Tailwind CSS v4 + shadcn/ui (radix style) design system
- Feastora brand foundation: Playfair Display + Inter, ivory/ink/emerald/champagne
  tokens, light + dark themes
- Custom 404 page and route error boundary
- zod-validated public environment variables
- ESLint (flat config) + Prettier + strict compiler flags

## Key features (roadmap)

- Public: home page, package browsing with backend search/filter/sort/pagination,
  package details with full menus, About, Contact
- Auth: Better Auth (email/password + Google), JWT, role-based dashboards
- Customer: bookings, cancellation, payment after completion, payment history
- Catering Manager: package + menu CRUD, booking requests, event status workflow,
  revenue overview
- Admin: users, managers, categories, packages, bookings, transactions
- **Feastora Assistant** — Gemini-powered catering chatbot
- Motion animations, responsive dashboards with charts, toasts, loading/empty/error
  states

## Tech stack & npm packages

| Area           | Packages                                                                           |
| -------------- | ---------------------------------------------------------------------------------- |
| Framework      | `next` (16), `react`, `react-dom`                                                  |
| Styling        | `tailwindcss`, `@tailwindcss/turbopack`, `tw-animate-css`, `shadcn`                |
| UI             | `radix-ui`, `lucide-react`, `class-variance-authority`, `cn`                       |
| Animation      | `motion`                                                                           |
| Validation     | `zod`                                                                              |
| Quality        | `typescript`, `eslint`, `eslint-config-next`, `eslint-config-prettier`, `prettier` |
| Auth (Stage 2) | `better-auth` _(planned)_                                                          |

## Getting started

```powershell
# 1. Install dependencies
npm install

# 2. Configure environment
Copy-Item .env.example .env.local   # then edit values if needed

# 3. Start the dev server (http://localhost:3000)
npm run dev
```

**Prerequisites:** Node.js ≥ 20.19, and the
[`feastora-server`](../feastora-server) API running on port 4000 for dynamic data.

## Scripts

| Command                           | Description                   |
| --------------------------------- | ----------------------------- |
| `npm run dev`                     | Start Next.js dev server      |
| `npm run build`                   | Production build              |
| `npm start`                       | Serve the production build    |
| `npm run lint`                    | ESLint over the whole project |
| `npm run typecheck`               | `tsc --noEmit` (strict)       |
| `npm run format` / `format:check` | Prettier write / verify       |

## Environment variables

Defined in [`.env.example`](.env.example) — copy to `.env.local`.

| Variable                   | Purpose                                               |
| -------------------------- | ----------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | Express API base URL (`http://localhost:4000/api/v1`) |
| `NEXT_PUBLIC_APP_URL`      | Public URL of this app                                |

> All secrets (Stripe, Gemini, MongoDB, Better Auth secret) live **only** on the
> server. Never prefix a secret with `NEXT_PUBLIC_`.

## Project structure

```
src/
├── app/                 # App Router routes, layouts, error/loading UI
│   ├── layout.tsx       # Root layout: fonts + metadata
│   ├── page.tsx         # Home (Stage-1 placeholder)
│   ├── error.tsx        # Route error boundary
│   └── not-found.tsx    # Custom 404
├── components/
│   ├── ui/              # shadcn/ui primitives
│   └── <feature>/       # feature components (later stages)
├── lib/
│   ├── env.ts           # zod-validated NEXT_PUBLIC_* env
│   └── utils.ts         # cn() helper
└── types/               # shared DTO types (later stages)
```

## Documentation

Architecture, requirements, API, database, security, roadmap, and deployment
docs live in the shared
[`feastora-docs`](../feastora-docs/README.md) folder — start with
[`project-overview.md`](../feastora-docs/project-overview.md).

## License

Private project — all rights reserved.
