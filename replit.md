# Workspace

## Overview

pnpm workspace monorepo using TypeScript. This project is the **FitCoach AI** — an AI-powered behavior-based fitness and nutrition coaching platform.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: OpenAI via Replit AI Integrations proxy (gpt-5.2)
- **Frontend**: React + Vite, Tailwind CSS, shadcn/ui
- **Markdown**: react-markdown + remark-gfm

## Project: FitCoach AI

An adaptive AI fitness coach that learns your habits and adjusts workout/meal plans based on your real-life behavior.

### Features
- User profile onboarding (age, weight, goals, dietary restrictions)
- AI-generated 7-day workout + meal plans (OpenAI gpt-5.2)
- Daily check-ins (sleep, mood, workout completion, time available)
- Adaptive plan regeneration based on check-in data
- AI chat coach with SSE streaming conversations
- Consistency score, workout streaks, stats dashboard
- Plan and check-in history

### Routes (Frontend)
- `/` — Onboarding/welcome
- `/setup` — Profile setup form
- `/dashboard` — Main hub with stats, active plan, check-in status
- `/plan` — Active plan detail (workout + meal plan in markdown)
- `/checkin` — Daily check-in form
- `/coach` — Streaming AI chat coach
- `/history` — Plan history + check-in log

### API Endpoints
- `GET/POST /api/users/profile` — User profile
- `GET/POST /api/plans` — List plans / generate new AI plan
- `GET /api/plans/active` — Active plan
- `GET /api/plans/:id` — Specific plan
- `GET/POST /api/checkins` — List / create check-ins
- `GET /api/checkins/today` — Today's check-in
- `GET /api/stats/summary` — Stats & streak
- `POST /api/chat/message` — Quick AI chat (non-streaming)
- `GET/POST /api/openai/conversations` — Chat conversations
- `GET /api/openai/conversations/:id` — Conversation with messages
- `POST /api/openai/conversations/:id/messages` — SSE streaming AI chat

### Database Tables
- `user_profiles` — User health profile
- `plans` — Generated AI plans
- `checkins` — Daily check-in logs
- `conversations` — Chat conversation sessions
- `messages` — Individual chat messages

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
