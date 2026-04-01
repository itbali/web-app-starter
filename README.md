# Web App Starter

Universal monorepo starter for web applications. Next.js frontend + NestJS backend, ready for any project.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15 (App Router), SCSS Modules, Zustand, React Hook Form + Zod, Axios, Lucide Icons |
| **Backend** | NestJS, Prisma ORM, PostgreSQL, Redis, BullMQ |
| **Auth** | Better Auth (email + password, sessions, RBAC) |
| **Payments** | Stripe (international) + YooKassa (Russia) |
| **Email** | Resend |
| **Storage** | S3-compatible (MinIO for local dev) |
| **Video** | HLS conversion via FFmpeg, HLS.js player |
| **Analytics** | PostHog |
| **Error Tracking** | Sentry (frontend + backend) |
| **API Protection** | Rate limiting (Throttler + Redis), Swagger auto-docs |
| **Logging** | Pino (structured, JSON in prod) |
| **LLM** | Google Gemini |
| **i18n** | next-intl (Russian + English) |
| **Testing** | Vitest + Playwright |
| **Infra** | Docker, Docker Compose, Nginx, Dokploy |

## Project Structure

```
├── apps/
│   ├── web/                # Next.js frontend (port 3000)
│   └── api/                # NestJS backend (port 4000)
├── packages/
│   ├── ui/                 # Shared UI components (SCSS Modules)
│   ├── shared/             # Types, Zod schemas, utils, constants
│   └── config/             # Shared ESLint, TypeScript configs
├── docker/
│   ├── Dockerfile.web      # Multi-stage Next.js build
│   ├── Dockerfile.api      # Multi-stage NestJS build + FFmpeg
│   └── nginx/              # Reverse proxy config
├── docker-compose.yml      # Local development
├── docker-compose.prod.yml # Production overrides
├── AGENTS.md               # Instructions for AI agents
└── .env.example            # All environment variables
```

## Quick Start

### Prerequisites

- Node.js >= 20
- pnpm >= 9
- Docker & Docker Compose (for local services)

### Setup

```bash
# 1. Clone and install
git clone <repo-url> my-project
cd my-project
pnpm install

# 2. Configure environment
cp .env.example .env
# Edit .env — set your secrets and API keys

# 3. Start infrastructure (Postgres, Redis, MinIO)
docker compose up postgres redis minio -d

# 4. Initialize database
pnpm db:generate
pnpm db:migrate
pnpm db:seed

# 5. Start development
pnpm dev
```

Frontend: http://localhost:3000
Backend: http://localhost:4000
API Docs: http://localhost:4000/api/docs
MinIO Console: http://localhost:9001

### Using Docker (full stack)

```bash
docker compose up --build
```

## Development

```bash
# Run all apps in dev mode
pnpm dev

# Run specific app
pnpm --filter web dev
pnpm --filter api dev

# Run tests
pnpm test

# Run E2E tests
pnpm test:e2e

# Prisma commands
pnpm db:generate    # Generate Prisma client
pnpm db:migrate     # Run migrations
pnpm db:seed        # Seed database
pnpm db:studio      # Open Prisma Studio

# Lint & format
pnpm lint
pnpm format

# Clean build artifacts
pnpm clean
```

## Backend Modules

| Module | Path | Description |
|--------|------|-------------|
| **Auth** | `modules/auth/` | Better Auth with email+password, sessions |
| **User** | `modules/user/` | Profile CRUD |
| **Payment (Stripe)** | `modules/payment/stripe/` | Checkout, subscriptions, webhooks |
| **Payment (YooKassa)** | `modules/payment/yookassa/` | Payments, refunds, webhooks |
| **Mail** | `modules/mail/` | Resend integration + templates |
| **Storage** | `modules/storage/` | S3 upload/download/signed URLs |
| **Video** | `modules/video/` | HLS conversion via FFmpeg + BullMQ |
| **Cache** | `modules/cache/` | Redis get/set/del/flush |
| **Queue** | `modules/queue/` | BullMQ global config |
| **Analytics** | `modules/analytics/` | PostHog server-side events |
| **Sentry** | `modules/sentry/` | Error tracking + performance |
| **AI** | `modules/ai/` | Google Gemini wrapper |
| **Health** | `modules/health/` | `/health` endpoint with DB/Redis check |

## UI Kit

The `packages/ui` package provides customizable components built with SCSS Modules:

- **Button** — variants: primary, secondary, outline, ghost, danger; sizes: sm, md, lg
- **Input** — with label, error, hint, icons
- **Textarea** — resizable, with label and error
- **Select** — native select with custom styling
- **Card** — variants: default, bordered, elevated; optional header/footer
- **Modal** — portal-based with focus trap, animated
- **Checkbox** — custom styled with indeterminate state
- **Toggle** — animated switch
- **Badge** — status indicators
- **Avatar** — image with initials fallback
- **Spinner** — CSS-only loading indicator
- **Toast** — notification system with context provider

All components support dark/light themes via CSS variables.

## Theming

Themes are controlled via `data-theme` attribute on `<html>`:

```scss
background: var(--color-bg);
color: var(--color-text);
border: 1px solid var(--color-border);
```

Toggle theme programmatically:

```tsx
import { useThemeStore } from '@/stores/use-theme-store';
const { theme, toggleTheme } = useThemeStore();
```

## Payments

Two payment providers out of the box:

- **Stripe** — international payments, subscriptions, checkout sessions
- **YooKassa** — Russian market payments, refunds, captures

The frontend pricing page (`/pricing`) auto-selects the provider based on user locale (`ru` → YooKassa, everything else → Stripe).

For local Stripe webhook testing:
```bash
stripe listen --forward-to localhost:4000/api/payments/stripe/webhook
```

## i18n

Supports Russian and English out of the box. Add more locales:

1. Create a message file in `apps/web/src/i18n/messages/{locale}.json`
2. Add the locale to `apps/web/src/i18n/config.ts`
3. Update the middleware matcher

## Environment Variables

See `.env.example` for all variables. Key groups:

- **App** — URLs, name, environment
- **Database** — PostgreSQL connection
- **Redis** — Cache and queue backend
- **Auth** — Better Auth secret (required)
- **Payments** — Stripe secret key + webhook secret, YooKassa shop ID + secret key
- **Email** — Resend API key
- **Storage** — S3 endpoint and credentials
- **Analytics** — PostHog project key
- **Error Tracking** — Sentry DSN
- **LLM** — Gemini API key
- **Rate Limiting** — TTL and max requests
- **Logging** — Log level
- **Video** — FFmpeg path, HLS output directory

Optional services (Sentry, Stripe, YooKassa, Resend, PostHog, Gemini) gracefully degrade when keys are not set.

## Deployment (Dokploy)

1. Push to your Git remote
2. In Dokploy, create a new application from `docker-compose.prod.yml`
3. Set environment variables in Dokploy dashboard
4. Deploy

The production compose uses Nginx as a reverse proxy with:
- Gzip compression
- Security headers
- WebSocket support
- Static asset caching
- 100MB upload limit (for video)

## AI Agent Support

This repository is designed to be deployed by AI agents. See `AGENTS.md` for:
- Complete setup instructions for LLMs
- Tech stack reference
- Conventions and patterns
- Troubleshooting guide

## Architecture Decisions

- **No Tailwind** — SCSS Modules for full control over styles and easier customization
- **No `any` types** — strict TypeScript throughout, proper interfaces for everything
- **Custom UI Kit** — no external component libraries, built from scratch for maximum flexibility
- **Better Auth** — modern, type-safe authentication that works with any framework
- **Dual payments** — Stripe for international + YooKassa for Russian market
- **BullMQ** — Redis-based job queues for heavy processing (video conversion, email sending)
- **Monorepo** — shared types and UI components between frontend and backend
- **Standalone Next.js** — optimized Docker builds with `output: 'standalone'`
- **Graceful degradation** — all optional services work without API keys (log warning, become no-ops)

## License

MIT
