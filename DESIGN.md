# HREF Design System — HreF Track

HreF Track adopts the shared HREF semantic design contract while keeping a green/emerald identity (brand green is the HreFTrack logo colour, #1f7a55, since 4 December 2026) and its separate admin and student workspace treatments.

## Decisions

- **Identity:** hybrid. Shared semantic neutrals, typography, spacing, radii, focus, motion, and status roles; green is the primary brand and emerald the secondary brand accent.
- **Theme:** system preference by default for semantic page surfaces; explicit `.light` and `.dark` root classes are supported as overrides.
- **Shell:** preserve distinct role-specific workspaces. Admin remains light and student remains dark. Desktop keeps the persistent sidebar; mobile uses a compact top bar with a native disclosure navigation menu and responsive content spacing.
- **Components:** keep the current Tailwind 3 utilities, Lucide icons, and existing component patterns. No component-library migration.

## Semantic roles

CSS variables use HSL channel values because the Tailwind 3 config wraps them with `hsl(var(--token))`.

- `--brand` / `--brand-foreground`: Track's green identity. `brand-50` to `brand-950` in `tailwind.config.ts` give the shade scale (600 = logo colour).
- `--brand-secondary`: Track's existing emerald identity accent.
- `--primary`: compatibility alias to the brand pair for existing shadcn-style utilities.
- `--accent` and `--selection`: neutral hover and selection surfaces, not brand colors.
- `--success`, `--warning`, `--danger`, and `--info`: semantic status roles.
- `--background`, `--card`, `--popover`, `--muted`, `--border`, and `--ring`: semantic surfaces and interaction states.
- `--sidebar` family: optional semantic roles for future gradual shell adoption; existing role-specific sidebar classes remain unchanged.

Prefer semantic utilities such as `bg-background`, `bg-card`, `text-foreground`, `border-border`, `bg-brand`, and `bg-accent` when touching components. Avoid introducing new literal colors in new UI.

## Typography and density

- Keep the existing Geist Sans and Geist Mono font files and current font setup.
- Use a consistent 4px spacing rhythm, compact readable type, border-first surfaces, and restrained shadows.
- Keep motion short and purposeful; respect reduced-motion preferences.

## Specialist and role-specific surfaces to preserve

- Admin management navigation, student management, counseling, and reporting workflows.
- Student dashboard, Mabbeppa reports, Action Plan, and English Hours.
- Existing green/emerald identity and status distinctions.
- Supabase authentication, role access, and data flows.
- Responsive layouts and current navigation behavior.

## Implementation boundaries

- This foundation adds semantic tokens and responsive navigation behavior to the existing role-specific shells; it is not a full screen redesign.
- Do not change authentication, authorization, Supabase queries, database schema, student data, or business behavior.
- Do not inspect or modify environment files, student records, exports, or private datasets.
- Keep changes incremental and reviewable. Work on one screen group at a time after the foundation is validated.
- Capture before/after screenshots at mobile and desktop widths for later visual refinements.

## Theme behavior

System preference sets the default semantic palette when neither `.light` nor `.dark` is applied to the root element. Explicit root classes take precedence. The current role-specific shells include intentionally fixed slate surfaces; these remain unchanged in this foundation.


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
