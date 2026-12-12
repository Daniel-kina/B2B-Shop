# B2B Shop Monorepo

## Workspace layout

- The root npm workspace contains `frontend/` (React, Vite, TypeScript) and `backend/` (Express, TypeScript, PostgreSQL/Prisma).
- Keep browser UI and client-only state in the frontend; keep persistence, authorization, pricing rules, and ERP integration in the backend.
- Frontend API requests use `/api`; Vite proxies that prefix to the backend on port `3000` during development.
- Backend feature code belongs in `src/routes/`, `src/controllers/`, `src/services/`, `src/middleware/`, `src/validators/`, or `src/utils/` according to responsibility.
- Frontend feature code belongs under `src/features/`; reusable UI primitives belong under `src/components/ui/`.

## B2B domain

- Scope customer data, users, customer-specific pricing, and orders to a company.
- Treat authorization, approval thresholds, price calculation, stock availability, and ERP exports as server-side responsibilities.
- Store money as fixed-precision database decimals; do not use floating-point arithmetic for authoritative totals.
- Keep order and approval state changes explicit and auditable. Never trust a company ID, role, price, or approval decision supplied by the browser.
- Use Prisma schema and migrations for database changes; do not edit generated Prisma client files.

## Development

- Run commands from the monorepo root or use explicit npm workspaces, e.g. `npm run dev -w backend`, `npm run typecheck -w backend`, and `npm run build -w frontend`.
- Keep secrets in ignored `.env` files; use `.env.example` only for safe placeholder values.
- Add focused tests for new behavior and preserve existing template behavior unless a task explicitly changes it.
