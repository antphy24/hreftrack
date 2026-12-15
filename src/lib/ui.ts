/**
 * Shared class strings for the HreF family rules (href-institute DESIGN.md): 12px cards, 10px controls,
 * border-first surfaces, the app colour only on the main button and focus ring, semantic status colours,
 * and about 150ms ease-out colour transitions.
 *
 * Every colour is a theme token, so the same classes work in light and dark on both sides. `paper` is the admin
 * workspace's set and `night` the student's; they differ only in spacing and width (the student forms fill their card).
 */

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
const motion = 'transition-colors duration-150 ease-out'

/** The app colour as text: the logo green on light, a lighter green on dark. */
export const brandText = 'text-brand-600 dark:text-brand-400'

export const paper = {
  card: 'rounded-xl border bg-card',
  title: 'text-lg font-semibold text-foreground',
  lead: 'mt-1 text-sm text-muted-foreground',
  label: 'mb-1.5 block text-sm font-medium text-foreground',
  input: `rounded-[10px] border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground ${motion} focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30`,
  button: `inline-flex items-center justify-center rounded-[10px] bg-brand-600 px-4 py-2 text-sm font-semibold text-white ${motion} hover:bg-brand-700 ${focusRing} focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60`,
  secondary: `inline-flex items-center justify-center rounded-[10px] border border-input bg-card px-4 py-2 text-sm font-medium text-foreground ${motion} hover:bg-muted ${focusRing}`,
  th: 'px-4 py-3 text-left text-xs font-medium text-muted-foreground',
}

export const night = {
  card: 'rounded-xl border bg-card p-6',
  title: paper.title,
  lead: paper.lead,
  label: paper.label,
  input: `w-full rounded-[10px] border border-input bg-background px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground ${motion} focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 sm:text-sm`,
  button: `flex w-full items-center justify-center rounded-[10px] bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white ${motion} hover:bg-brand-700 ${focusRing} focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-60`,
  choice: `rounded-[10px] border bg-background ${motion} hover:border-input`,
  th: paper.th,
}

/** Tabs inside a page: neutral text, the current one in full text colour with a 2px app-colour line under it. */
export function tabClass(active: boolean) {
  return `-mb-px border-b-2 px-4 py-3 text-sm font-medium ${motion} ${focusRing} ${
    active ? 'border-brand-600 text-foreground dark:border-brand-400' : 'border-transparent text-muted-foreground hover:text-foreground'
  }`
}

/** Semantic status messages. They read the status tokens, so they follow light and dark. */
export const note = {
  error: 'rounded-[10px] bg-danger-soft px-3 py-2.5 text-sm font-medium text-danger-foreground',
  success: 'flex items-center rounded-[10px] bg-success-soft px-3 py-2.5 text-sm font-medium text-success-foreground',
  warning: 'rounded-[10px] bg-warning-soft px-3 py-2.5 text-sm font-medium text-warning-foreground',
}
