# CLAUDE.md — Project Instructions for Claude

## Project Overview

Universal monorepo starter: Next.js 15 (frontend) + NestJS (backend) + custom UI kit + shared types.

## Monorepo Structure

```
apps/web/         — Next.js 15, App Router, SCSS Modules, port 3000
apps/api/         — NestJS, Prisma, port 4000
packages/ui/      — @repo/ui — React components with SCSS Modules
packages/shared/  — @repo/shared — Types, Zod schemas, utils
```

## Commands

```bash
pnpm dev              # Start all apps
pnpm build            # Build all
pnpm test             # Run tests (Vitest)
pnpm test:e2e         # Run E2E tests (Playwright)
pnpm lint             # Lint all
pnpm db:generate      # Generate Prisma client
pnpm db:migrate       # Run Prisma migrations
pnpm db:seed          # Seed database
pnpm db:studio        # Open Prisma Studio
pnpm --filter web dev # Run only frontend
pnpm --filter api dev # Run only backend
```

## Strict Type Safety

- **NEVER use `any` type** — always define proper interfaces/types
- **NEVER use `eslint-disable` comments** — fix the root cause instead
- All code must be fully type-safe with strict TypeScript

## Key Conventions

### Styling
- **SCSS Modules only** — never Tailwind, never inline styles
- All colors via CSS variables: `var(--color-bg)`, `var(--color-text)`, `var(--color-primary)`, etc.
- Theme switching via `data-theme` attribute on `<html>`
- Breakpoints and mixins in `apps/web/src/styles/_mixins.scss`

### Components
- Use `@repo/ui` components (Button, Input, Select, Card, Modal, etc.) — never raw HTML for these
- Icons from `lucide-react` only
- File naming: kebab-case, component naming: PascalCase

### State & Data
- Zustand for global state (`apps/web/src/stores/`)
- React Hook Form + Zod for forms
- Axios instance from `@/lib/api` for API calls — never raw fetch
- Prisma for database — never raw SQL
- BullMQ for background jobs

### Auth & RBAC
- Better Auth on server (`apps/api/src/modules/auth/`)
- Better Auth React client (`apps/web/src/lib/auth-client.ts`) — use `getAuthClient()` accessor
- Protect API routes with `@UseGuards(AuthGuard)` + `@CurrentUser()` decorator
- Use `@Roles('admin')` for admin-only routes (RolesGuard)
- Use `@Public()` for unauthenticated routes (health, webhooks)

### Payments
- Stripe for international payments (`apps/api/src/modules/payment/stripe/`)
- YooKassa for Russian market (`apps/api/src/modules/payment/yookassa/`)
- Unified payment types in `packages/shared/src/types/payment.ts`
- Webhook endpoints must have `@SkipRateLimit()` decorator

### Error Tracking
- Sentry on both frontend (`@sentry/nextjs`) and backend (`@sentry/node`)
- Backend: `SentryService` in `apps/api/src/modules/sentry/`
- Frontend: configs in `apps/web/sentry.*.config.ts`
- 5xx errors auto-reported, graceful degradation if DSN not set

### API Protection & Docs
- Rate limiting via `@nestjs/throttler` with Redis storage (60 req/min default)
- Override per route: `@RateLimit(limit, ttl)`, skip: `@SkipRateLimit()`
- Swagger auto-docs at `/api/docs`
- Structured logging via Pino (JSON in prod, pretty in dev)

### i18n
- All user-facing strings via `useTranslations()` from next-intl
- Messages in `apps/web/src/i18n/messages/{en,ru}.json`

### Backend Modules
- Each feature = NestJS module in `apps/api/src/modules/<name>/`
- Register new modules in `apps/api/src/app.module.ts`
- Modules: auth, user, mail, storage, video, queue, cache, analytics, ai, health, sentry, payment (stripe + yookassa)

### Shared Code
- Types → `packages/shared/src/types/`
- Zod schemas → `packages/shared/src/schemas/`
- Import as `@repo/shared`

## Environment
- `.env.example` has all required variables
- Frontend env vars must start with `NEXT_PUBLIC_`
- Env validated with Zod at API startup
- Optional services (Sentry, Stripe, YooKassa, Resend, PostHog, Gemini) gracefully degrade if keys not set

## Infrastructure
- Docker Compose for local dev (Postgres, Redis, MinIO)
- Dokploy for production deployment
- Nginx reverse proxy in production
