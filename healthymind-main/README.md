# MindCampus

MindCampus is a demo-ready multi-tenant mental health and psychological support SaaS for students in higher education. It includes a public marketing site, student experience, counselor and admin dashboards, and a safety-aware AI chatbot scaffold.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase-ready auth and data utilities
- OpenAI Responses API scaffold
- React Hook Form + Zod
- Recharts
- Vitest

## Features

- Marketing website with pricing, FAQ, contact, privacy, safety, and university/student pages
- Student dashboard, onboarding, mood tracking, journaling, resources, support requests, and chatbot UI
- Counselor, admin, and super-admin dashboard scaffolds
- Validation-backed API routes for mood, journal, support, onboarding, resources, and chat
- Crisis detection helper and visible safety messaging
- Supabase SQL migrations and starter seed content

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env.local
```

3. Start the dev server:

```bash
npm run dev
```

## Environment Variables

See [`.env.example`](/C:/Users/Ankit/Documents/New%20project/.env.example).

Important values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY`
- `NEXT_PUBLIC_APP_URL`

If Supabase or OpenAI variables are missing, the app still renders with demo data and a fallback chat response.

## Supabase

SQL files live in [supabase/migrations/001_init.sql](/C:/Users/Ankit/Documents/New%20project/supabase/migrations/001_init.sql) and [supabase/migrations/002_rls.sql](/C:/Users/Ankit/Documents/New%20project/supabase/migrations/002_rls.sql).

Demo seed data lives in [supabase/seed/demo.sql](/C:/Users/Ankit/Documents/New%20project/supabase/seed/demo.sql).

Recommended setup:

1. Create a Supabase project.
2. Run the migration files in order.
3. Run the demo seed SQL.
4. Replace the cookie-based demo auth with live Supabase auth flows.

## Auth Notes

The current repository uses a lightweight demo session cookie so the role-based routes can be explored immediately:

- student -> `/dashboard`
- counselor -> `/counselor`
- admin -> `/admin`
- super admin -> `/super-admin`

This makes the repo runnable before backend credentials are configured. The Supabase server/browser helpers are already scaffolded for replacing the demo session approach.

## Chatbot Safety

MindCampus Guide is intentionally constrained:

- it does not diagnose
- it does not claim to be a therapist
- it checks for explicit crisis language
- it switches to urgent guidance when self-harm or crisis indicators are detected

Before production use, add:

- institution-configured regional crisis resources
- human escalation workflows
- logging and review rules aligned with policy
- legal, privacy, and clinical review

## Tests

Run:

```bash
npm run test
```

Included tests cover:

- schema validation
- crisis detection helper behavior

## Deployment

The app is structured for Vercel deployment. Before deploying:

- configure environment variables
- connect Supabase auth/session flows
- replace demo data with live queries
- review safety, legal, and compliance requirements
