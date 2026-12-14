'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Children, type ReactNode } from 'react'
import { useSidebarCollapsed } from '@/components/Sidebar'

/**
 * A sidebar link on a Night surface. The current page gets full text colour, the muted surface and a 2px HreFTrack
 * green line on its leading edge (the HreF family's active-navigation rule); icons stay neutral.
 * An optional count sits at the end; its marks carry `.dark` so an amber count uses its Night colours on the sidebar
 * in both workspaces. When the sidebar is collapsed, the count becomes a dot on the icon and moves into the tooltip.
 */
export function NavLink({
  href,
  exact = false,
  count,
  countLabel,
  tone = 'neutral',
  children,
}: {
  href: string
  exact?: boolean
  /** A small number at the end of the link, such as reports that came in today. Hidden when 0 or missing. */
  count?: number
  /** What the number means, for the tooltip and screen readers, e.g. "peer reports today". */
  countLabel?: string
  /** "attention" (amber) when the number is work that waits; "neutral" when it is only information. */
  tone?: 'neutral' | 'attention'
  children: ReactNode
}) {
  const pathname = usePathname() ?? ''
  const collapsed = useSidebarCollapsed()
  const label = Children.toArray(children).filter((c) => typeof c === 'string').join('').trim()
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + '/')
  const showCount = typeof count === 'number' && count > 0
  const countText = showCount ? `${count}${countLabel ? ` ${countLabel}` : ''}` : ''
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      title={collapsed ? (showCount ? `${label}: ${countText}` : label) : undefined}
      className={`relative flex items-center rounded-[10px] px-4 py-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 [&>svg]:mr-3 [&>svg]:h-5 [&>svg]:w-5 [&>svg]:shrink-0 group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:px-0 group-data-[collapsed=true]/sidebar:[&>svg]:mr-0 ${
        active
          ? 'bg-slate-800 font-semibold text-white shadow-[inset_2px_0_0_theme(colors.brand.400)] [&>svg]:text-slate-200'
          : 'font-medium text-slate-300 hover:bg-slate-800/60 hover:text-white [&>svg]:text-slate-400'
      }`}
    >
      {Children.map(children, (child) =>
        typeof child === 'string' ? <span className="truncate group-data-[collapsed=true]/sidebar:sr-only">{child}</span> : child
      )}
      {showCount && (
        <>
          <span
            aria-hidden="true"
            className={`dark ml-auto rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums group-data-[collapsed=true]/sidebar:hidden ${
              tone === 'attention' ? 'bg-warning-soft text-warning-foreground' : 'bg-white/10 text-slate-300'
            }`}
          >
            {count}
          </span>
          <span
            aria-hidden="true"
            className={`dark absolute right-3 top-2 hidden h-2 w-2 rounded-full group-data-[collapsed=true]/sidebar:block ${
              tone === 'attention' ? 'bg-warning' : 'bg-slate-500'
            }`}
          />
          <span className="sr-only">, {countText}</span>
        </>
      )}
    </Link>
  )
}
