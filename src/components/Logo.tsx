import { cn } from '@/lib/utils'

/**
 * The HreFTrack logo: the HreF "Link" mark with a checklist in its green square, plus the name, sized like the
 * HreFCode and HreFAstro wordmarks. Master files live in the href-institute repo under brand/. The outline square
 * follows --foreground, so the mark adapts to light and dark; the square's green is the fixed logo colour.
 */
export function Wordmark({ className, size = 'md' }: { className?: string; size?: 'md' | 'lg' }) {
  const lg = size === 'lg'
  return (
    <span className={cn('flex items-center gap-2 font-[650] tracking-[-0.02em] text-foreground', lg ? 'text-2xl' : 'text-lg', className)}>
      <svg viewBox="0 0 64 64" aria-hidden="true" className={cn('shrink-0', lg ? 'size-10' : 'size-8')}>
        <rect x="12" y="12" width="30" height="30" rx="8" fill="none" style={{ stroke: 'hsl(var(--foreground))' }} strokeWidth="5.5" />
        <rect x="24" y="24" width="30" height="30" rx="8" fill="#1f7a55" />
        <g transform="translate(39 39) scale(0.75) translate(-12 -12)" fill="none" stroke="#ffffff" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d="m3 7 2 2 4-4" /><path d="m3 17 2 2 4-4" /><path d="M13 7h8" /><path d="M13 17h8" /></g>
      </svg>
      <span>
        HreF<span className="text-brand-600 dark:text-brand-400">Track</span>
      </span>
    </span>
  )
}
