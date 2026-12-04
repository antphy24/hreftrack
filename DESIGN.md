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

- Both the admin and student shells expose a compact `All HreF apps` icon link beside the existing HreF Track logo in the desktop sidebar and mobile top bar.
- The link returns to `https://href.institute`, where the authenticated Portal app grid remains the central app launcher and applies its existing access filtering.
- Preserve the distinct light admin and dark student shell treatments, role-specific navigation, mobile disclosure menus, and sign-out confirmation behavior.
- This is a cross-app navigation link only; do not change Track authentication, authorization, role routing, or workspace structure.
