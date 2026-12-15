# hreftrack: HreFTrack (track.href.institute)

The school's records app of the HreF apps: English Hour (self logs and peer reports), Mabbeppa (cleaning areas),
Adab, action plans and counseling. Admins manage it in `/admin`, students use `/student`. It is one of the HreF
apps on the shared Supabase project href-school and shares their login.

This repository is **public**: keep secrets, env values, student data and internal-only notes out of every file
here, this one included.

**Ecosystem:** how all HreF apps share login and data, and the decisions already made, are in the Portal repo
`antphy24/href-institute` (private), files `docs/ECOSYSTEM.md` and `docs/DECISIONS.md`. Read them before
changing login, access or anything shared.

## Stack

Next.js **14.2** (App Router, `src/middleware.ts`), React 18, Tailwind 3 with `tailwindcss-animate`,
`@supabase/ssr` 0.12 used with the old `get`/`set`/`remove` cookie API, Lucide, Recharts. TypeScript. The other
HreF apps are on Next 16; do not copy Next 16 patterns (async `cookies()`, `proxy.ts`) into this repo, and do not
upgrade Next as a side effect of other work. No tests.

## Run

```bash
npm install
npm run dev
npm run build && npm run lint   # lint is `next lint` (ESLint 8)
```

There is no `.env.example`. Env names: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY` (server only), `NEXT_PUBLIC_COOKIE_DOMAIN` (`.href.institute` in production, empty
locally), optional `LOGIN_DOMAIN`.

## Login and access

- No login form here: everyone logs in at the Portal. Signed out on any page → `https://href.institute/login?next=<page>`
  (`src/middleware.ts`, helpers in `src/lib/portal.ts`, optional `NEXT_PUBLIC_PORTAL_URL` for a local Portal).
  `/login` and `/student/change-password` only forward to the Portal. Login ID = NIS or NIK →
  `<login_id>@id.href.institute` (`src/lib/login-id.ts`).
- First or reset passwords: when `app_metadata.must_change_password` is true the middleware sends the person to the
  Portal's `/change-password?next=<page>` before anything else.
- Shared cookie: `src/utils/supabase/cookies.ts` uses `NEXT_PUBLIC_COOKIE_DOMAIN` only when the page is on that
  domain, so `*.vercel.app` previews and localhost keep their own cookie (and can't log in through the Portal).
  `src/middleware.ts` clears old track-only `sb-` cookies once (marker cookie `track-shared-cookie`).
- Pages are guarded in `src/middleware.ts` by `track.profiles.role` (`admin` or `student`); a signed-in person with
  no Track profile sees `/no-access`. Admin actions check `track.is_admin()`, which reads `core.app_access` (app `track`).
- Students get Track access through `core.set_access` (`src/app/admin/students/actions.ts`); accounts themselves
  are made and reset in the Portal.
- Sign out: `src/app/auth/signout/route.ts` (`scope: 'local'`: this browser only), then the Portal's login.

## Database

Schema `track` on href-school, exposed in the Data API; both Supabase clients set `db: { schema: 'track' }`.
Tables and views in use: `profiles`, `english_statements`, `english_self_logs`, `english_peer_reports`, `mabbeppa_areas`,
`mabbeppa_indicators`, `mabbeppa_assignments`, `mabbeppa_logs`, `adab_categories`, `adab_items`, `adab_logs`,
`counseling_logs`, `counseling_students`, `student_names`. Shared reads: `core.people`, `core.app_access`
(`.schema('core')`). `supabase/schema.sql` is the old public-schema version and does not match the live
database; there is no migration folder. Schema changes are SQL run by hand in the href-school SQL Editor: write
them as a new file and say so in the pull request.

## Where things are

`src/app/admin/*` and `src/app/student/*` (one folder per feature, server actions in `actions.ts`),
`src/components/` (AppSidebar, FamilyBar, AccountMenu, ThemeToggle, modals), `src/utils/supabase/` (server, client, admin, cookies),
`src/lib/actions/counseling.ts`.

## Deploy

Vercel (no `vercel.json`), domain track.href.institute.

## Rules

- Follow `DESIGN.md` here (Track green `#1f7a55`, HreF family shell) and the family contract in the Portal repo.
- Never trust cookies for roles: read them from the database on each request, as the middleware does.
- Work on a branch and open a pull request; the owner reviews and merges.
