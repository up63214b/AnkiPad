# AnkiPad — Agent Takeover Note

## For: OpenClaw (or any successor agent)
## Date: 2026-03-25

---

## Project Overview

AnkiPad is a **spaced repetition flashcard app** based on the Ebbinghaus forgetting curve. It supports both **iOS (SwiftUI)** and **Web (Next.js)**, sharing the same data via **Supabase** (PostgreSQL + Auth).

Reference app: **reminDO**

---

## Current Status

### Completed
- **Requirements document** (`requirements.md`) — comprehensive spec covering all screens, data models, algorithms, and tech stack
- **Next.js project scaffolding** (`web/`) — Next.js 15 + TypeScript + Tailwind CSS v4, initialized and dependencies installed
- **DB migration file** (`supabase/migrations/00001_create_tables.sql`) — table definitions for decks, cards, review_logs with RLS
- **Supabase setup guide** (`docs/supabase-setup.md`) — instructions for setting up the Supabase project

### NOT Yet Done (in priority order)
1. **Supabase project creation & configuration** — need to create the actual Supabase project, run migrations, configure Auth providers (Google OAuth, email+password)
2. **Authentication implementation** — login/logout UI + Supabase Auth integration on the web app
3. **Flashcard study screen** — the core learning experience with 3D flip animation and 3-tier response (Again/Hard/Good)
4. **Card management screen** — CRUD for cards, search, deck filtering
5. **Deck management screen** — CRUD for decks, default "一般" deck
6. **CSV import/export** — import cards from CSV, export to CSV
7. **iOS app (Phase 2)** — SwiftUI app with same functionality

---

## Key Files to Read First

1. `requirements.md` — **READ THIS FIRST**. Full spec with screen designs, data models, forgetting curve algorithm, UI/UX guidelines
2. `CLAUDE.md` — project-specific development rules
3. `progress.txt` — progress tracker (update this as you work)
4. `lessons.md` — lessons learned log (add entries when you hit issues)
5. `docs/supabase-setup.md` — Supabase configuration instructions
6. `supabase/migrations/00001_create_tables.sql` — DB schema

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Web Frontend | Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 |
| iOS (Phase 2) | SwiftUI + Supabase Swift SDK |
| Backend/DB | Supabase (PostgreSQL + Auth + RLS) |
| Hosting | Vercel |
| Auth | Google OAuth + Email/Password via Supabase Auth |

---

## Forgetting Curve Algorithm

Stages: 1d → 3d → 7d → 14d → 30d → 60d → 120d (repeats)

- **Good (覚えた)**: advance stage, schedule next review per interval
- **Hard (あいまい)**: keep stage, review tomorrow
- **Again (忘れた)**: reset to stage 0, review tomorrow

---

## Development Rules

- DB changes must use migration files (`supabase/migrations/`)
- RLS policies required on all tables (users can only access their own data)
- Environment variables (Supabase URL, anon key) go in `.env.local`, never committed
- The owner is a programming beginner — add brief Japanese inline comments for non-obvious logic
- Before modifying code, explain the planned changes and get approval

---

## Project Structure

```
AnkiPad/
├── TAKEOVER.md             ← this file
├── requirements.md         ← full requirements spec
├── CLAUDE.md               ← project rules
├── progress.txt            ← progress tracker
├── lessons.md              ← lessons learned
├── docs/
│   └── supabase-setup.md   ← Supabase setup guide
├── supabase/
│   └── migrations/
│       └── 00001_create_tables.sql
├── web/                    ← Next.js app (scaffolded)
│   ├── src/app/
│   ├── package.json
│   └── ...
└── ios/                    ← (not yet created, Phase 2)
```

---

## Next Immediate Steps

1. Create Supabase project and run `00001_create_tables.sql`
2. Configure Google OAuth + email auth in Supabase dashboard
3. Add `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Install `@supabase/supabase-js` and `@supabase/ssr` in the web project
5. Implement login page with Google + email/password auth
6. Build the flashcard study screen (the core feature)
