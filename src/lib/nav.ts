// Classes for a row in the Night sidebar, shared by NavLink, the collapse button and the log out button.
// A plain module (no "use client"), so server and client components can both import it.
//
// HreF family navigation row (same shape as HreF Class): 36px tall, 18px Lucide icons at a 1.75 stroke, 10px radius.
// The current page gets full text colour on the muted surface and a 2px HreFTrack green line on its leading edge.
// On the icon rail (the sidebar's `group/sidebar` has data-collapsed="true") a row becomes a 40px square.

export const rowBase =
  'group/item relative flex h-9 items-center gap-3 rounded-[10px] px-2.5 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 [&>svg]:h-[18px] [&>svg]:w-[18px] [&>svg]:shrink-0 [&>svg]:[stroke-width:1.75] group-data-[collapsed=true]/sidebar:mx-auto group-data-[collapsed=true]/sidebar:w-10 group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:px-0'

export const rowActive =
  'bg-slate-800 font-semibold text-white before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-brand-400 [&>svg]:text-white'

export const rowIdle =
  'font-medium text-slate-400 hover:bg-slate-800/60 hover:text-white [&>svg]:text-slate-500 hover:[&>svg]:text-slate-200'

/** A button styled as an idle row (log out, collapse). */
export const rowButton = `${rowBase} ${rowIdle} w-full`
