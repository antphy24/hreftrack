'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Children, type ReactNode } from 'react'
import { rowActive, rowBase, rowIdle } from '@/lib/nav'

/** The label shown beside the icon rail on hover or keyboard focus (the rail shows icons only). */
export function RailTooltip({ text }: { text: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-white px-2 py-1 text-xs font-medium text-slate-900 opacity-0 shadow-md transition-opacity duration-150 group-hover/item:opacity-100 group-focus-visible/item:opacity-100 group-data-[collapsed=true]/sidebar:block"
    >
      {text}
    </span>
  )
}

/**
 * A sidebar link on a Night surface. An optional count sits at the end as a small pill (99+ above 99); its marks
 * carry `.dark` so an amber count uses its Night colours in both workspaces. On the icon rail the count becomes a
 * dot on the icon, and the label and count show in a tooltip.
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
  const label = Children.toArray(children).filter((c) => typeof c === 'string').join('').trim()
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + '/')
  const showCount = typeof count === 'number' && count > 0
  const countText = showCount ? `${count}${countLabel ? ` ${countLabel}` : ''}` : ''
  return (
    <Link href={href} aria-current={active ? 'page' : undefined} className={`${rowBase} ${active ? rowActive : rowIdle}`}>
      {Children.map(children, (child) =>
        typeof child === 'string' ? (
          <span className="min-w-0 flex-1 truncate group-data-[collapsed=true]/sidebar:sr-only">{child}</span>
        ) : (
          child
        )
      )}
      {showCount && (
        <>
          <span
            aria-hidden="true"
            className={`dark min-w-5 rounded-full px-1.5 text-center text-xs font-semibold leading-5 tabular-nums group-data-[collapsed=true]/sidebar:hidden ${
              tone === 'attention' ? 'bg-warning-soft text-warning-foreground' : 'bg-white/10 text-slate-300'
            }`}
          >
            {count > 99 ? '99+' : count}
          </span>
          <span
            aria-hidden="true"
            className={`dark absolute right-1.5 top-1.5 hidden h-2 w-2 rounded-full ring-2 ring-slate-900 group-data-[collapsed=true]/sidebar:block ${
              tone === 'attention' ? 'bg-warning' : 'bg-slate-400'
            }`}
          />
          <span className="sr-only">, {countText}</span>
        </>
      )}
      <RailTooltip text={showCount ? `${label} · ${countText}` : label} />
    </Link>
  )
}

/** A small heading over a group of links; on the icon rail it becomes a short divider. */
export function NavGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p aria-hidden="true" className="px-2.5 pb-1 pt-5 text-xs font-medium text-slate-500 group-data-[collapsed=true]/sidebar:hidden">
        {label}
      </p>
      <div aria-hidden="true" className="mx-auto my-3 hidden h-px w-6 bg-slate-800 group-data-[collapsed=true]/sidebar:block" />
      <div className="space-y-0.5">{children}</div>
    </div>
  )
}
