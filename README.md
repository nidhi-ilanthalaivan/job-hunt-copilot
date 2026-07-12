# AI Job Hunt Copilot

Track every application, recruiter email, OA deadline, interview, follow-up, and resume
version in one dashboard — with AI-generated resume/job match scores and email summaries.

**Stack:** Next.js 14 (App Router) · PostgreSQL + Prisma · OpenAI API · Gmail API · Tailwind CSS

---

## 1. Prerequisites

- Node.js 18+
- A PostgreSQL database (local via [Postgres.app](https://postgresapp.com/) / Docker, or hosted via
  [Neon](https://neon.tech) / [Supabase](https://supabase.com) — either works fine)
- An [OpenAI API key](https://platform.openai.com/api-keys)
- A Google Cloud project with the Gmail API enabled (for the Gmail sync feature — optional to start)

## 2. Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and fill in your values
cp .env.example .env

# 3. Push the schema to your database
npx prisma migrate dev --name init

# 4. Run the app
npm run dev
```

Visit `http://localhost:3000` — it redirects to `/dashboard`.

## 3. Environment variables (`.env`)

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Your Postgres connection string, e.g. `postgresql://user:pass@localhost:5432/job_hunt_copilot` |
| `OPENAI_API_KEY` | https://platform.openai.com/api-keys |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | https://console.cloud.google.com/apis/credentials — create an "OAuth client ID" of type "Web application" |
| `GOOGLE_REDIRECT_URI` | `http://localhost:3000/api/gmail/callback` (must match what you add in Google Cloud console) |
| `DEMO_USER_EMAIL` | Any email — this app ships with a single "demo user" instead of a full auth system, to keep things simple. Swap in NextAuth/Clerk later if you want multi-user. |

### Setting up Gmail API access
1. In [Google Cloud Console](https://console.cloud.google.com/), create a project.
2. Enable the **Gmail API** (APIs & Services → Library).
3. Configure the OAuth consent screen (External is fine for personal use; add yourself as a test user).
4. Create OAuth client ID credentials (Web application), add `http://localhost:3000/api/gmail/callback`
   as an authorized redirect URI.
5. Copy the Client ID/Secret into `.env`.
6. In the app, click **"Connect Gmail"** in the sidebar — it'll walk you through consent, then you can
   hit **"Sync Gmail now"** on the dashboard to pull in recent recruiter/ATS emails.

## 4. How it works

- **Application tracker** (`/applications`) — CRUD for every job you're tracking, with status
  (Saved → Applied → OA → Phone Screen → Interview → Offer/Rejected), deadlines, and interviews.
- **Resume/job match scoring** (`lib/openai.ts` → `scoreResumeMatch`) — sends your resume text +
  job description to `gpt-4o-mini`, gets back a 0–100 score with rationale. Triggered automatically
  when you add an application with both a job description and a resume attached, or on-demand via
  `POST /api/match-score`.
- **Email summaries** (`lib/openai.ts` → `summarizeEmail`, `app/api/gmail/sync/route.ts`) — pulls
  recent Gmail messages matching a job-search query, summarizes each with OpenAI into a category
  (Interview Invite, Rejection, Offer, etc.) + suggested next action, and best-effort links it to a
  matching application by company name.
- **Deadline reminders** (`/api/deadlines`, `DeadlineAlerts` component) — any `Deadline` row with a
  future `dueDate` shows up on the dashboard, sorted soonest-first, color-coded by urgency.
- **Resume versions** (`ResumeVersion` model, `/api/resumes`) — store multiple resume drafts and
  attach the right one to each application.

## 5. Project structure

```
app/
  dashboard/            → main overview page
  applications/         → list, detail, and "new" pages
  api/
    applications/       → CRUD
    match-score/        → on-demand AI scoring
    resumes/            → resume version CRUD
    deadlines/          → deadline CRUD
    gmail/auth|callback/sync → OAuth flow + email sync
components/              → Sidebar, ApplicationTable, StatusBadge, MatchScoreBadge,
                            DashboardStats, DeadlineAlerts, EmailSummaryList
lib/
  prisma.ts             → Prisma client singleton
  openai.ts             → match scoring + email summarization
  gmail.ts              → OAuth + Gmail message fetching/parsing
  utils.ts              → shared helpers, status labels/colors
prisma/schema.prisma     → data model
```

## 6. Next steps / things you'll likely want to add

- **Real auth** — swap `getOrCreateDemoUser()` for NextAuth or Clerk once you have more than one user.
- **Cron job for deadline reminders** — wire up a scheduled job (Vercel Cron, or a simple `node-cron`
  script) that emails/texts you when a deadline is within 24–48 hours.
- **Resume upload/parsing** — currently `ResumeVersion.content` expects plain text; add PDF parsing
  (e.g. `pdf-parse`) if you want to upload actual resume files.
- **Auto status updates from email** — when `summarizeEmail` returns "Interview Invite" or
  "Rejection" for a linked application, auto-update `Application.status`.
- **Job board scraping** — "updated job board" from the original spec isn't built yet; consider
  pulling from a job board API (e.g. Adzuna, JSearch) or RSS feeds into a `JobPosting` table you can
  browse and one-click convert into an `Application`.

## 7. Deploying

Works well on Vercel + a hosted Postgres (Neon/Supabase). Set the same env vars in your hosting
provider's dashboard, and update `GOOGLE_REDIRECT_URI` / the redirect URI in Google Cloud Console
to your production domain.
