'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Children, type ReactNode } from 'react'
import { useSidebarCollapsed } from '@/components/Sidebar'

/**
 * A sidebar link on a Night surface. The current page gets full text colour, the muted surface and a 2px HreFTrack
 * green line on its leading edge (the HreF family's active-navigation rule); icons stay neutral.
 */
export function NavLink({ href, exact = false, children }: { href: string; exact?: boolean; children: ReactNode }) {
  const pathname = usePathname() ?? ''
  const collapsed = useSidebarCollapsed()
  const label = Children.toArray(children).filter((c) => typeof c === 'string').join('').trim()
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + '/')
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      title={collapsed ? label : undefined}
      className={`flex items-center rounded-[10px] px-4 py-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 [&>svg]:mr-3 [&>svg]:h-5 [&>svg]:w-5 [&>svg]:shrink-0 group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:px-0 group-data-[collapsed=true]/sidebar:[&>svg]:mr-0 ${
        active
          ? 'bg-slate-800 font-semibold text-white shadow-[inset_2px_0_0_theme(colors.brand.400)] [&>svg]:text-slate-200'
          : 'font-medium text-slate-300 hover:bg-slate-800/60 hover:text-white [&>svg]:text-slate-400'
      }`}
    >
      {Children.map(children, (child) =>
        typeof child === 'string' ? <span className="truncate group-data-[collapsed=true]/sidebar:sr-only">{child}</span> : child
      )}
    </Link>
  )
}
