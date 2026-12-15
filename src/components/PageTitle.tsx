'use client'

import { usePathname } from 'next/navigation'
import { PageHeader } from './PageHeader'

/**
 * The title row for the section the person is in, rendered once by the admin and student layouts so the pages
 * don't each repeat it. The longest matching prefix wins. `descriptions` adds the line under a title, such as
 * the date under "Today".
 */
export function PageTitle({ titles, descriptions = {} }: { titles: Record<string, string>; descriptions?: Record<string, string> }) {
  const pathname = usePathname() ?? ''
  const match = Object.keys(titles)
    .filter((href) => pathname === href || pathname.startsWith(href + '/'))
    .sort((a, b) => b.length - a.length)[0]
  if (!match) return null
  return <PageHeader title={titles[match]} description={descriptions[match]} />
}
