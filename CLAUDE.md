# CLAUDE.md — Installation Tracker

## What This Is

A web app for **Chimneys for Africa** to track chimney installations in East African communities (Kenya, Tanzania, Uganda, Rwanda, Ethiopia) and collect photographic verification at 6 months, 12 months, and 3 years post-installation.

## Architecture

```
┌──────────────┐     ┌──────────────────┐     ┌─────────────┐
│  Next.js App │────→│    Supabase      │     │   Mapbox    │
│  (Cloud Run) │     │  ┌────────────┐  │     │  GL JS      │
│              │     │  │ Postgres   │  │     │  (satellite) │
│  - App Router│     │  │ + RLS      │  │     └─────────────┘
│  - shadcn/ui │     │  ├────────────┤  │
│  - Tailwind  │     │  │ Auth       │  │     ┌─────────────┐
│              │     │  │ (magic link│  │     │   Resend    │
│              │     │  ├────────────┤  │     │  (email     │
│              │     │  │ Storage    │  │     │  reminders) │
│              │     │  │ (photos)   │  │     └─────────────┘
└──────────────┘     │  └────────────┘  │
                     └──────────────────┘
```

## Tech Stack

- **Frontend:** Next.js 16 (App Router) + TypeScript + Tailwind + shadcn/ui
- **Backend/DB:** Supabase (Postgres + Auth + Storage)
- **Map:** Mapbox GL JS via `react-map-gl` (satellite imagery)
- **Email:** Resend (verification reminders)
- **Deploy:** Google Cloud Run (europe-west1)
- **CI/CD:** GitHub Actions → Cloud Build → Cloud Run

## Project Structure

```
src/
├── app/
│   ├── (auth)/login/          # Magic link login page
│   ├── (auth)/callback/       # Auth callback handler
│   ├── (dashboard)/layout.tsx # Sidebar + main content layout
│   ├── (dashboard)/map/       # Map view with filters
│   ├── (dashboard)/projects/  # Project list, detail, create
│   ├── (dashboard)/verifications/ # Verification queue
│   └── api/cron/reminders/    # Daily reminder cron endpoint
├── components/
│   ├── map/                   # MapView (Mapbox)
│   ├── projects/              # ProjectForm, ProjectCard
│   ├── verifications/         # VerificationForm, VerificationTimeline
│   ├── layout/                # SidebarNav
│   └── ui/                    # shadcn/ui components
├── lib/
│   ├── supabase/              # Client (browser), Server, Middleware
│   └── email/                 # Reminder email templates
├── types/                     # TypeScript types (mirrors DB schema)
└── utils/                     # Milestones, photo upload/compression
```

## Database Schema

```
profiles
├── id (uuid, FK → auth.users)
├── email, full_name, role (admin|field_partner)
├── organization, country

projects (installations)
├── id, name, description, product_type
├── lat, lng, country, region, community_name
├── installed_by (FK → profiles), installed_date
├── status (active|inactive|decommissioned)
├── photos[] (URLs to Supabase Storage)

verifications (auto-created by DB trigger on project insert)
├── id, project_id (FK → projects)
├── milestone (6mo|12mo|3yr), status (pending|submitted|approved|flagged)
├── submitted_by, submitted_at
├── photos[], notes, condition_rating (1-5)
├── due_date (auto-calculated), reminder_sent_at
└── UNIQUE(project_id, milestone)
```

**Key triggers:**
- New user signup → auto-creates profile
- New project → auto-creates 3 verification records (6mo, 12mo, 3yr)
- RLS enforced: admins see all, field partners can view + submit verifications

## Running Locally

```bash
bun install
cp .env.local.example .env.local  # Fill in values (see below)
bun dev                            # http://localhost:3000
```

## Environment Variables

| Variable | Where to get it |
|----------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same location |
| `SUPABASE_SERVICE_ROLE_KEY` | Same location (keep secret!) |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | mapbox.com → Account → Default public token |
| `NEXT_PUBLIC_SITE_URL` | Your deployed URL (e.g., https://your-app.run.app) |
| `RESEND_API_KEY` | resend.com → API Keys |
| `CRON_SECRET` | Any random string (protects the reminder endpoint) |

## Deploying

Push to `main` branch → GitHub Actions auto-deploys to Cloud Run.

Manual deploy: `gcloud builds submit --config=cloudbuild.yaml --project=random-ai-builds --region=europe-west1`

## Common Tasks

**Add a new product type:** No code change needed — product_type is a free-text field on the project form.

**Add a new country:** Update the `COUNTRIES` array in `src/utils/milestones.ts` and the CHECK constraint in the DB migration.

**Change verification milestones:** Update `MILESTONE_LABELS` in `src/utils/milestones.ts`, the `handle_new_project()` trigger in SQL, and the CHECK constraint on `verifications.milestone`.

**Make someone an admin:** In Supabase Dashboard → Table Editor → profiles → set their `role` to `admin`.

**Check overdue verifications:** Go to /verifications → Overdue tab.
