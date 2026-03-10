# Chimneys for Africa — Installation Tracker

Track chimney installations across East African communities with map visualization and photographic verification at 6, 12, and 36 months.

## Features

- **Interactive Map** — Satellite imagery map showing all installations with status markers and filtering by country/status
- **Project Management** — Create installations by clicking the map, upload photos, track status
- **Verification Workflow** — Submit photo evidence and condition ratings at 6mo, 12mo, and 3yr milestones
- **Email Reminders** — Automated reminders when verifications are due or overdue
- **Role-Based Access** — Admins manage everything; field partners view projects and submit verifications

## Quick Start

```bash
# Install dependencies
bun install

# Set up environment
cp .env.local.example .env.local
# Fill in your Supabase, Mapbox, and Resend credentials

# Run locally
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database Setup

1. Create a [Supabase](https://supabase.com) project
2. Run `supabase/migrations/001_initial_schema.sql` in the SQL Editor
3. Copy your project URL and anon key to `.env.local`

## Deployment

Pushing to `main` automatically deploys to Google Cloud Run via GitHub Actions.

See [CLAUDE.md](./CLAUDE.md) for full architecture docs, common tasks, and troubleshooting.
