import Link from 'next/link'
import { Logo } from '@/components/Logo'

/** The HreF Institute mark: outline square and solid square, both in the current text colour. */
export function InstituteMark({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect x="12" y="12" width="30" height="30" rx="8" fill="none" stroke="currentColor" strokeWidth="5.5" />
      <rect x="24" y="24" width="30" height="30" rx="8" fill="currentColor" />
    </svg>
  )
}

/**
 * The HreF family bar (href-institute brand/family/README.md): the Institute mark linking back to the Portal,
 * whose access-filtered app grid is the app switcher, a hairline, then the HreFTrack lockup linking home.
 * variant="dark" is for Night surfaces (both sidebars and the student top bar), "light" for Paper.
 */
export function FamilyBar({ home, variant = 'dark' }: { home: string; variant?: 'light' | 'dark' }) {
  const dark = variant === 'dark'
  return (
    <div className="flex min-w-0 items-center gap-2">
      <a
        href="https://href.institute"
        aria-label="All HreF apps"
        title="All HreF apps"
        className={`inline-flex h-8 w-8 shrink-0 items-center group-data-[collapsed=true]/sidebar:hidden justify-center rounded-[10px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 ${
          dark ? 'text-slate-100 hover:bg-slate-800 focus-visible:ring-brand-400' : 'text-slate-950 hover:bg-slate-100 focus-visible:ring-brand-600'
        }`}
      >
        <InstituteMark className="h-[22px] w-[22px]" />
      </a>
      <span aria-hidden="true" className={`h-5 w-px shrink-0 group-data-[collapsed=true]/sidebar:hidden ${dark ? 'bg-slate-700' : 'bg-slate-200'}`} />
      <Link
        href={home}
        aria-label="HreFTrack home"
        className={`min-w-0 rounded-[10px] focus-visible:outline-none focus-visible:ring-2 ${dark ? 'focus-visible:ring-brand-400' : 'focus-visible:ring-brand-600'}`}
      >
        <Logo variant={variant} iconClassName="mr-2 h-7 w-7 shrink-0 group-data-[collapsed=true]/sidebar:mr-0 group-data-[collapsed=true]/sidebar:h-8 group-data-[collapsed=true]/sidebar:w-8" className="text-lg font-[650] tracking-[-0.02em] group-data-[collapsed=true]/sidebar:sr-only" />
      </Link>
    </div>
  )
}

/** One quiet line at the foot of the sidebar: the small Institute mark and the institution's name. */
export function InstituteLine() {
  return (
    <p className="flex items-center gap-1.5 px-2.5 pt-3 text-xs text-slate-500 group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:px-0">
      <InstituteMark className="h-3.5 w-3.5 shrink-0" />
      <span className="group-data-[collapsed=true]/sidebar:sr-only">HreF Institute</span>
    </p>
  )
}
