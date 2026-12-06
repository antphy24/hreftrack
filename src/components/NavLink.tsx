'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/**
 * A sidebar link on a Night surface. The current page gets full text colour, the muted surface and a 2px HreFTrack
 * green line on its leading edge (the HreF family's active-navigation rule); icons stay neutral.
 */
export function NavLink({ href, exact = false, children }: { href: string; exact?: boolean; children: ReactNode }) {
  const pathname = usePathname() ?? ''
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + '/')
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center rounded-[10px] px-4 py-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 [&>svg]:mr-3 [&>svg]:h-5 [&>svg]:w-5 [&>svg]:shrink-0 ${
        active
          ? 'bg-slate-800 font-semibold text-white shadow-[inset_2px_0_0_theme(colors.brand.400)] [&>svg]:text-slate-200'
          : 'font-medium text-slate-300 hover:bg-slate-800/60 hover:text-white [&>svg]:text-slate-400'
      }`}
    >
      {children}
    </Link>
  )
}
