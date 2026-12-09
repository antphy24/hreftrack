/**
 * Shared class strings for the HreF family rules (href-institute DESIGN.md): 12px cards, 10px controls,
 * border-first surfaces, the app colour only on the main button and focus ring, semantic status colours,
 * and about 150ms ease-out colour transitions.
 *
 * `night` is for the student workspace (Night ground), `paper` for the admin workspace (Paper ground).
 */

const focusRing = 'focus-visible:outline-none focus-visible:ring-2'
const motion = 'transition-colors duration-150 ease-out'

export const night = {
  card: 'rounded-xl border border-slate-800 bg-slate-900 p-6',
  title: 'text-lg font-semibold text-white',
  lead: 'mt-1 text-sm text-slate-400',
  label: 'mb-1.5 block text-sm font-medium text-slate-300',
  input: `w-full rounded-[10px] border border-slate-700 bg-slate-950 px-3 py-2.5 text-base text-slate-100 placeholder-slate-500 ${motion} focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/40 sm:text-sm`,
  button: `flex w-full items-center justify-center rounded-[10px] bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white ${motion} hover:bg-brand-700 ${focusRing} focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60`,
  choice: `rounded-[10px] border border-slate-800 bg-slate-950 ${motion} hover:border-slate-700`,
  th: 'px-4 py-3 text-left text-xs font-medium text-slate-400',
}

export const paper = {
  card: 'rounded-xl border border-slate-200 bg-white',
  title: 'text-lg font-semibold text-slate-950',
  lead: 'mt-1 text-sm text-slate-600',
  label: 'mb-1.5 block text-sm font-medium text-slate-700',
  input: `rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-sm text-slate-950 placeholder-slate-500 ${motion} focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30`,
  button: `inline-flex items-center justify-center rounded-[10px] bg-brand-600 px-4 py-2 text-sm font-semibold text-white ${motion} hover:bg-brand-700 ${focusRing} focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60`,
  secondary: `inline-flex items-center justify-center rounded-[10px] border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 ${motion} hover:bg-slate-100 ${focusRing} focus-visible:ring-brand-600`,
  th: 'px-4 py-3 text-left text-xs font-medium text-slate-600',
}

/** Tabs inside a page: neutral text, the current one in full text colour with a 2px app-colour line under it. */
export function tabClass(active: boolean) {
  return `-mb-px border-b-2 px-4 py-3 text-sm font-medium ${motion} ${focusRing} focus-visible:ring-brand-600 ${
    active ? 'border-brand-600 text-slate-950' : 'border-transparent text-slate-600 hover:text-slate-950'
  }`
}

/** Semantic status messages. They read the status tokens, so they follow the workspace's light or dark scope. */
export const note = {
  error: 'rounded-[10px] bg-danger-soft px-3 py-2.5 text-sm font-medium text-danger-foreground',
  success: 'flex items-center rounded-[10px] bg-success-soft px-3 py-2.5 text-sm font-medium text-success-foreground',
  warning: 'rounded-[10px] bg-warning-soft px-3 py-2.5 text-sm font-medium text-warning-foreground',
}
