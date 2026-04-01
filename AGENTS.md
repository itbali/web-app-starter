# AGENTS.md — Instructions for AI Agents

This file provides context for LLM-based agents (Claude, GPT, Gemini, etc.) that work with this repository. If you are an AI agent, read this file first.

## What Is This Repository?

A **universal monorepo starter** for web applications. It provides a production-ready foundation with authentication, payments, email, storage, video processing, analytics, error tracking, and i18n — so you can focus on building domain-specific features instead of boilerplate.

## Repository Structure

```
apps/web/     → Next.js 15 (App Router) — frontend on port 3000
apps/api/     → NestJS — backend API on port 4000
packages/ui/  → Custom UI kit (SCSS Modules, React components)
packages/shared/ → Shared types, Zod schemas, utilities, constants
docker/       → Dockerfiles and nginx config
```

## Tech Stack Quick Reference

| What | How |
|------|-----|
| Styling | SCSS Modules with CSS variables. **No Tailwind.** |
| State | Zustand stores in `apps/web/src/stores/` |
| Forms | React Hook Form + Zod schemas from `@repo/shared` |
| API calls | Axios instance at `apps/web/src/lib/api.ts` |
| Icons | Lucide React (`lucide-react` package) |
| Auth | Better Auth — server: `apps/api/src/modules/auth/`, client: `apps/web/src/lib/auth-client.ts` (`getAuthClient()`) |
| RBAC | `@Roles('admin')` guard + `@Public()` decorator for open routes |
| Database | PostgreSQL via Prisma. Schema at `apps/api/prisma/schema.prisma` |
| Cache | Redis via `apps/api/src/modules/cache/cache.service.ts` |
| Queues | BullMQ via `apps/api/src/modules/queue/queue.module.ts` |
| Email | Resend via `apps/api/src/modules/mail/mail.service.ts` |
| Storage | S3-compatible via `apps/api/src/modules/storage/storage.service.ts` |
| Video | HLS conversion via `apps/api/src/modules/video/video.service.ts` |
| Payments (intl) | Stripe via `apps/api/src/modules/payment/stripe/` |
| Payments (RU) | YooKassa via `apps/api/src/modules/payment/yookassa/` |
| Analytics | PostHog — server: `apps/api/src/modules/analytics/`, client: `apps/web/src/components/providers/posthog-provider.tsx` |
| Error tracking | Sentry — server: `apps/api/src/modules/sentry/`, client: `apps/web/sentry.*.config.ts` |
| Rate limiting | `@nestjs/throttler` with Redis storage, 60 req/min default |
| API docs | Swagger at `/api/docs` (auto-generated from decorators) |
| Logging | Pino via `nestjs-pino` (JSON in prod, pretty in dev) |
| LLM | Google Gemini via `apps/api/src/modules/ai/ai.service.ts` |
| i18n | next-intl. Messages in `apps/web/src/i18n/messages/` |
| Theme | Dark/light via `data-theme` attribute + CSS variables |

## CRITICAL: Code Quality Rules

**These rules are non-negotiable. Violating them is a bug.**

1. **NEVER use `any` type** — always define proper interfaces, generics, or mapped types
2. **NEVER use `eslint-disable` comments** — fix the root cause instead
3. **NEVER use `as` type casting** unless it's a narrowing assertion (e.g. `as string` after a type guard)
4. For complex third-party types (e.g. better-auth), create wrapper functions or accessor patterns instead of falling back to `any`

## How To Set Up a New Project From This Starter

When a user asks you to create a new project using this starter, follow these steps:

### Step 1: Clone and Configure

```bash
git clone <this-repo-url> <project-name>
cd <project-name>
rm -rf .git && git init
```

### Step 2: Install Dependencies

```bash
pnpm install
```

### Step 3: Environment Setup

```bash
cp .env.example .env
```

**Ask the user for these values** (they are required):
- `BETTER_AUTH_SECRET` — generate a random 32+ character string

**Optional services** (gracefully degrade if not set):
- `RESEND_API_KEY` — from https://resend.com (email)
- `NEXT_PUBLIC_POSTHOG_KEY` — from https://posthog.com (analytics)
- `GEMINI_API_KEY` — from https://ai.google.dev (AI features)
- `SENTRY_DSN` + `NEXT_PUBLIC_SENTRY_DSN` — from https://sentry.io (error tracking)
- `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` — from https://stripe.com (international payments)
- `YOOKASSA_SHOP_ID` + `YOOKASSA_SECRET_KEY` — from https://yookassa.ru (Russian payments)

For local development, the defaults for Postgres, Redis, and MinIO work out of the box with Docker Compose.

### Step 4: Start Services

```bash
# Start Postgres, Redis, MinIO
docker compose up postgres redis minio -d

# Generate Prisma client and run migrations
pnpm db:generate
pnpm db:migrate

# Seed with initial data (optional)
pnpm db:seed

# Start dev servers
pnpm dev
```

### Step 5: Customize for the User's Project

1. **Rename the project** — update `name` fields in root `package.json`
2. **Update Prisma schema** — add domain-specific models to `apps/api/prisma/schema.prisma`
3. **Add API endpoints** — create new modules in `apps/api/src/modules/`
4. **Add pages** — create new routes in `apps/web/src/app/[locale]/`
5. **Add translations** — update message files in `apps/web/src/i18n/messages/`
6. **Add UI components** — extend `packages/ui/` if needed
7. **Configure payments** — set Stripe/YooKassa keys in `.env`, customize pricing plans

## Conventions to Follow

### Frontend (Next.js)

- **File naming**: kebab-case for files, PascalCase for components
- **Styling**: Always use `.module.scss` files, never inline styles or Tailwind
- **Components**: Place shared components in `packages/ui/`, page-specific components alongside the page
- **State**: Use Zustand stores for global state, React state for local
- **Forms**: Always use React Hook Form + Zod. Define schemas in `@repo/shared`
- **API calls**: Always use the Axios instance from `@/lib/api`, never raw fetch
- **Auth client**: Use `getAuthClient()` from `@/lib/auth-client` — e.g. `getAuthClient().signIn.email({...})`
- **Icons**: Import from `lucide-react`, e.g. `import { Home } from 'lucide-react'`
- **Theme**: Use CSS variables (`var(--color-*)`) for all colors — never hardcode colors
- **i18n**: All user-facing strings must use `useTranslations()` from next-intl
- **Errors**: Sentry auto-captures via global error boundary and axios interceptor

### Backend (NestJS)

- **Module structure**: Each feature is a NestJS module in `src/modules/`
- **Validation**: Use Zod schemas for request validation via the ZodValidationPipe
- **Auth**: Protect routes with `@UseGuards(AuthGuard)` and get user with `@CurrentUser()`
- **RBAC**: Use `@Roles('admin')` for admin-only routes, `@Public()` for unauthenticated routes
- **Rate limiting**: Applied globally (60/min). Use `@RateLimit(limit, ttl)` to override, `@SkipRateLimit()` for webhooks
- **Database**: Use Prisma — never write raw SQL unless necessary for performance
- **Queues**: Use BullMQ for any heavy/async work (email, video processing, etc.)
- **Caching**: Use CacheService for Redis operations
- **Error handling**: Throw NestJS HttpExceptions, the global filter handles formatting + Sentry reporting
- **Logging**: Use NestJS `Logger` (backed by Pino) — never `console.log`
- **API docs**: Add `@ApiTags`, `@ApiOperation`, `@ApiResponse` to new controllers. DTO classes need `@ApiProperty`

### Payments

- **Stripe** (international): `apps/api/src/modules/payment/stripe/stripe.service.ts`
  - Checkout sessions, subscriptions, webhook processing
  - Uses official `stripe` npm package with built-in TypeScript types
- **YooKassa** (Russia): `apps/api/src/modules/payment/yookassa/yookassa.service.ts`
  - Payments, captures, refunds, webhook processing
  - Uses axios + custom type definitions (no official SDK)
- **Unified types**: `packages/shared/src/types/payment.ts` — `PaymentProvider`, `PaymentStatus`
- **Prisma models**: `Payment`, `Subscription` in schema
- **Frontend pricing**: `apps/web/src/app/[locale]/(marketing)/pricing/` — auto-selects provider by locale
- **Webhook security**: All webhook endpoints use `@SkipRateLimit()` and `@Public()`

### Shared Package

- **Types**: Define interfaces in `packages/shared/src/types/`
- **Schemas**: Define Zod schemas in `packages/shared/src/schemas/`
- **Import as**: `import { User, loginSchema } from '@repo/shared'`

### UI Kit

- **Adding components**: Create a folder in `packages/ui/src/components/`, follow the pattern of existing components
- **Export**: Re-export from `packages/ui/src/index.ts`
- **Import as**: `import { Button, Input, Card } from '@repo/ui'`
- **Theming**: All components use CSS variables — they automatically adapt to dark/light theme

## Adding New Features — Patterns

### New API Module

```bash
mkdir -p apps/api/src/modules/feature-name
```

Create these files:
- `feature-name.module.ts` — NestJS module
- `feature-name.controller.ts` — REST endpoints (add `@ApiTags`, `@ApiOperation`)
- `feature-name.service.ts` — business logic

Register the module in `apps/api/src/app.module.ts`.

### New Frontend Page

Create route in `apps/web/src/app/[locale]/(dashboard)/feature-name/`:
- `page.tsx` — page component
- `page.module.scss` — styles

Add translations to `en.json` and `ru.json`.

### New Database Model

1. Add model to `apps/api/prisma/schema.prisma`
2. Run `pnpm db:generate` then `pnpm db:migrate`
3. Add types to `packages/shared/src/types/`

### New Payment Flow

1. Add pricing plan to `packages/shared/src/types/payment.ts`
2. Create checkout logic in the relevant payment service (Stripe or YooKassa)
3. Handle webhook events for payment confirmation
4. Update frontend pricing page if needed

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `pnpm install` fails | Make sure pnpm >= 9 and Node >= 20 |
| Database connection error | Check `docker compose ps` — postgres must be running |
| Prisma client not found | Run `pnpm db:generate` |
| SCSS not loading | Check that files use `.module.scss` extension |
| Env vars not working | Frontend vars must start with `NEXT_PUBLIC_` |
| Port already in use | Kill the process or change port in `.env` |
| Swagger not loading | Visit `/api/docs` (not `/docs`) |
| Rate limit hit in dev | Increase `RATE_LIMIT_MAX` in `.env` or add `@SkipRateLimit()` |
| Sentry not reporting | Check `SENTRY_DSN` is set — it gracefully degrades without it |
| Stripe webhooks failing | Run `stripe listen --forward-to localhost:4000/api/payments/stripe/webhook` locally |

## Important Notes

- This repo is designed to be the **starting point**, not a framework. Modify anything you need.
- The UI kit is intentionally minimal — extend it as the project grows.
- Authentication is pre-configured but can be swapped — Better Auth supports many providers.
- Video/HLS processing requires FFmpeg installed on the host (included in Docker image).
- All environment variables are validated at startup with Zod — required vars crash with clear error, optional ones gracefully degrade.
- **All optional services** (Sentry, Stripe, YooKassa, Resend, PostHog, Gemini) work without API keys — they just log a warning and become no-ops.
- **Swagger UI** is available at `/api/docs` in all environments — consider disabling in production if the API is private.
