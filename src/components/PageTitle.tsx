'use client'

import { usePathname } from 'next/navigation'

/**
 * The header title: the name of the current section, so the page does not repeat a generic "Dashboard" heading.
 * The longest matching prefix wins.
 */
export function PageTitle({ titles, className }: { titles: Record<string, string>; className?: string }) {
  const pathname = usePathname() ?? ''
  const match = Object.keys(titles)
    .filter((href) => pathname === href || pathname.startsWith(href + '/'))
    .sort((a, b) => b.length - a.length)[0]
  if (!match) return null
  return <h1 className={className}>{titles[match]}</h1>
}
