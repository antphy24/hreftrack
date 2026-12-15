import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Wordmark } from './Logo'

/** The HreF Institute mark: outline square and solid square, both in the current text colour. */
export function InstituteMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn('shrink-0', className)}>
      <rect x="12" y="12" width="30" height="30" rx="8" fill="none" stroke="currentColor" strokeWidth="5.5" />
      <rect x="24" y="24" width="30" height="30" rx="8" fill="currentColor" />
    </svg>
  )
}

/**
 * The HreF family bar (href-institute brand/family/README.md), with the same sizes and spacing as HreFCode and
 * HreFAstro: the Institute mark linking back to the Portal, whose access-filtered app grid is the app switcher,
 * a hairline, then the HreFTrack lockup linking to this app's home.
 */
export function FamilyBar({ home }: { home: string }) {
  return (
    <div className="flex shrink-0 items-center gap-2.5">
      <a
        href="https://href.institute"
        aria-label="All HreF apps"
        title="All HreF apps"
        className="flex size-9 items-center justify-center rounded-[10px] text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <InstituteMark className="size-6" />
      </a>
      <span aria-hidden="true" className="h-5 w-px bg-border" />
      <Link href={home} className="rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="HreFTrack home">
        <Wordmark />
      </Link>
    </div>
  )
}
