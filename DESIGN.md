# HREF Design System — HreF Track

HreF Track adopts the shared HREF semantic design contract while keeping a green/emerald identity (brand green is the HreFTrack logo colour, #1f7a55, since 4 December 2026) and its separate admin and student workspace treatments.

## Decisions

- **Identity:** hybrid. Shared semantic neutrals, typography, spacing, radii, focus, motion, and status roles; HreFTrack green is the only brand colour in the UI. `--brand-secondary` (emerald) stays defined for compatibility but is not used for UI.
- **Theme:** system preference by default for semantic page surfaces; explicit `.light` and `.dark` root classes are supported as overrides.
- **Shell:** the HreF family shell (href-institute `DESIGN.md`, "HreF family"): family bar at the top of a Night sidebar, active item with a 2px green leading line, the Institute line at the foot. Admin works on Paper (the wrapper carries `.light`) and student on Night (the wrapper carries `.dark`), so semantic and status tokens resolve to the right palette inside each workspace. The header shows the current section's name (`components/PageTitle.tsx`). Students reach Change password and Log out from the foot of the navigation. On desktop the sidebar can be collapsed to an icon rail (`components/Sidebar.tsx`); the choice is kept in the `track-sidebar` cookie so the server renders the same width on the next visit, and labels stay available to screen readers and as tooltips. Mobile uses a compact top bar with a native disclosure navigation menu. Sidebar rows follow HreF Class: 36px tall, 18px Lucide icons at a 1.75 stroke, neutral icons, a 2px green leading line on the current page (classes in `src/lib/nav.ts`, a plain module both server and client code import). The collapse button sits in the sidebar header next to the family bar; on the rail, group labels become short dividers and labels show as tooltips. Icons: Today `Sun`, English Hours `Languages`, Action Plan `ListChecks`, Mabbeppa `Sparkles`, Students `GraduationCap`, Counseling `HeartHandshake`; the student sidebar and dashboard use the same program icons. The admin sidebar is grouped (Today; Programs: English Hours, Action Plan, Mabbeppa; People: Students, Counseling), shows small counts only for today's news or waiting work (amber for work that waits: Mabbeppa areas not reported today, open follow-ups; neutral for information: peer reports today; 99+ above 99), and ends with an account row (initial, name, role, log out). Counts are worked out on the server in `src/lib/today.ts`, never in a `"use client"` file.
- **Components:** keep the current Tailwind 3 utilities, Lucide icons, and existing component patterns. No component-library migration.

## Semantic roles

CSS variables use HSL channel values because the Tailwind 3 config wraps them with `hsl(var(--token))`.

- `--brand` / `--brand-foreground`: Track's green identity. `brand-50` to `brand-950` in `tailwind.config.ts` give the shade scale (600 = logo colour).
- `--brand-secondary`: legacy emerald, kept for compatibility; do not use it in new UI.
- `--primary`: compatibility alias to the brand pair for existing shadcn-style utilities.
- `--accent` and `--selection`: neutral hover and selection surfaces, not brand colors.
- `--success`, `--warning`, `--danger`, and `--info`: semantic status roles.
- `--background`, `--card`, `--popover`, `--muted`, `--border`, and `--ring`: semantic surfaces and interaction states.
- `--sidebar` family: optional semantic roles for future gradual shell adoption; existing role-specific sidebar classes remain unchanged.

Shared class strings for cards, fields, buttons, tabs and status messages live in `src/lib/ui.ts` (`night` for the student workspace, `paper` for admin). Prefer them, and semantic utilities such as `bg-background`, `bg-card`, `text-foreground`, `border-border`, `bg-brand`, and `bg-accent` when touching components. Avoid introducing new literal colors in new UI.

## Typography and density

- Keep the existing Geist Sans and Geist Mono font files and current font setup.
- Use a consistent 4px spacing rhythm, compact readable type, border-first surfaces, and restrained shadows.
- Keep motion short and purposeful; respect reduced-motion preferences.

## Specialist and role-specific surfaces to preserve

- Admin management navigation, student management, counseling, and reporting workflows.
- Student dashboard, Mabbeppa reports, Action Plan, and English Hours.
- The green identity and the semantic status distinctions.
- Supabase authentication, role access, and data flows.
- Responsive layouts and current navigation behavior.

## Implementation boundaries

- This foundation adds semantic tokens and responsive navigation behavior to the existing role-specific shells; it is not a full screen redesign.
- Do not change authentication, authorization, Supabase queries, database schema, student data, or business behavior.
- Do not inspect or modify environment files, student records, exports, or private datasets.
- Keep changes incremental and reviewable. Work on one screen group at a time after the foundation is validated.
- Capture before/after screenshots at mobile and desktop widths for later visual refinements.

## Theme behavior

System preference sets the default semantic palette when neither `.light` nor `.dark` is applied. A `.light` or `.dark` class on any element sets the palette for everything inside it; the admin and student workspaces use this. `slate-*` and `gray-*` utilities are mapped to the HreF neutral scale (Paper at 50, Night at 950) in `tailwind.config.ts`.


## HreF app launcher shell extension

- Both the admin and student shells start with the HreF family bar (`src/components/FamilyBar.tsx`): the Institute mark linking to `https://href.institute`, a hairline, then the HreFTrack lockup, in the desktop sidebar and mobile top bar.
- The Portal's authenticated app grid remains the central app launcher and applies its existing access filtering.
- Preserve the distinct light admin and dark student shell treatments, role-specific navigation, mobile disclosure menus, and sign-out confirmation behavior.
- This is a cross-app navigation link only; do not change Track authentication, authorization, role routing, or workspace structure.

## HreF family (shared by every app)

- **Ground:** Paper and Night neutrals from `href-institute/brand/family/`, in every app and both themes: Paper
  `#f5f6f9`, cards white, borders `#dfe2ea`, text Ink `#16181d`, muted text `#596075`; Night `#12151d`, cards
  `#1a1e28`, borders `#2c3243`, text `#e7e9ef`, muted text `#9aa1b4`. Dark shells (HreFTrack's student and admin
  sidebars) use Night, not slate or black.
- **Family bar:** the top left of every app is the same cluster: the Institute mark (ink, or white on Night) linking
  to `https://href.institute`, a 1px hairline, then the app lockup linking to the app's home. It sits in the top bar
  or at the top of the sidebar. The Portal's access-filtered app grid is the app switcher; apps do not list other apps.
- **Wordmark:** "HreF" in the text colour and the app name in its logo colour (a lighter step of it on Night), Geist
  650 at -2% tracking, or the outlined lockup from `brand/lockup/` where the UI font is not Geist.
- **Colour budget:** the app colour appears on the mark and app name, the main button, the active navigation
  indicator, the focus ring, and progress and charts. It never fills headers, sidebars, page grounds, headings or
  cards, and there are no gradients, glows or blurred colour shapes. Navigation icons are neutral. Status colours
  stay semantic.
- **Active navigation:** the current item is in full text colour on the muted surface with a 2px app-colour line on
  its leading edge (sidebar) or under it (top bar), and carries `aria-current="page"`.
- **Shape and motion:** 10px corners for controls, 12px for cards, 16px for dialogs and the login card. Focus: 2px
  ring in the app colour. Motion about 150ms ease-out, none under reduced motion.
- **Login:** the app lockup above a 16px-corner card on Paper: "Log in" heading, labelled fields, main button in the
  app colour, one help line; role choices (student, teacher, admin) as a segmented control inside the card. Below the
  card, the small Institute line.
- **Institute line:** one quiet line with the small Institute mark and "HreF Institute", at the foot of the page or
  sidebar.
- **Labels:** sentence case. No tracked capitals.

### In HreFTrack

- `tailwind.config.ts` maps `slate` and `gray` to the family neutral scale, so existing utilities land on Paper and Night.
- Sidebar links use `src/components/NavLink.tsx` for the active state. The login page is the family login, with the student/admin choice as a segmented control.
- Page content (dashboard cards, forms) still carries older purple, teal and gradient accents; bring those in line one screen group at a time.

## Page rules (from the HreF family contract)

- Cards: 12px corners (`rounded-xl`), a border, no shadow. Controls: 10px (`rounded-md` or `rounded-[10px]`). Dialogs and the login card: 16px.
- Colour budget: green only on the mark and app name, the main button, the active navigation and tab line, focus rings, and progress and charts. Navigation and card icons stay neutral. No second accent colour, no gradients, glows or blur.
- Status messages use the `success`, `warning` and `danger` tokens (`note` in `src/lib/ui.ts`), never literal red, green or amber, and never the brand colour.
- Charts use the `--chart-1` to `--chart-5` values, green first.
- Motion: colour transitions of about 150ms ease-out. No hover lifts, scaling or sliding arrows.
- Labels in sentence case; no all-caps or tracked table headers. Program names (Action Plan, English Hours, Mabbeppa, Adab) keep their capitals.
- Tables sit in a `custom-scrollbar overflow-x-auto` wrapper with unwrapped headers, so a wide table scrolls sideways inside its card instead of squeezing or widening the page.
- No page heading that repeats the header title, and no helper paragraphs that restate the navigation.
- "Today" means since 00:00 school time (WITA, Asia/Makassar), worked out on the server (`schoolDayStart` in `src/lib/today.ts`), not the browser's midnight.
- The admin home (`/admin/dashboard`, titled Today) is short: one "Needs you" list (each line a count, what it means and one button), check-ins today as progress bars, and the latest peer reports.
- Records pages (English Hours, Mabbeppa, Action Plan) share one layout: tabs as links with `?tab=` (`PageTabs` in `src/components/Records.tsx`), records first and setup tabs after; a filter bar that is a plain GET form (range: today, 7 days (default), 30 days, all; search on the student's name or NIS); 25 rows a page with Previous/Next; Export CSV from a server route (`<page>/export`) that checks the admin role and uses the same filters. Query helpers sit in each page's `records.ts`, so the page and the export can't drift apart.
- Setup tabs keep their own managers (client components). Deleting something that records point to (a statement, area, indicator, category or item) always asks first and says what else goes with it.
- Counseling lives at `/admin/counseling` (Overview, History, New session); the old `/admin/dashboard/counseling` addresses redirect (`next.config.mjs`). Overview leads with the open follow-ups, each with History and Mark done. Mark done sets `requires_followup` to false; the session stays in History. History uses the records layout (range, student search, "Open follow-ups only", 25 a page) and keeps notes hidden on screen.
- Students: search on the left; Import, Add student (main button) and a More menu on the right. Remove all students sits in More and asks the admin to type "remove all" first. Columns: Name, NIS, Class (from the school list), Added.

## Wording

- Use the same program names everywhere: English Hours, Action Plan, Mabbeppa, Counseling (no "Mabbeppa Report").
- Placeholders in sentence case with no trailing dots: "Choose a class", "Search by name or NIS".
- Messages say what happened ("Areas and assignments imported."), alerts are titled by what they are about, not "Alert" or "Success".
- Confirms say what is removed and what stays ("Remove this cleaner from the area? Their past reports stay.").
