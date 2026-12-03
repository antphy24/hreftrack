import Link from 'next/link'
import { LayoutGrid } from 'lucide-react'

export function HrefAppsLink({ className = '' }: { className?: string }) {
  return (
    <Link
      href="https://href.institute"
      aria-label="Open HreF app launcher"
      title="All HreF apps"
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-current/20 text-current transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40 ${className}`}
    >
      <LayoutGrid className="h-4 w-4" aria-hidden="true" />
    </Link>
  )
}
