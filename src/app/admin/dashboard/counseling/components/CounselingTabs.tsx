'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PlusCircle } from 'lucide-react'
import { paper, tabClass } from '@/lib/ui'

const TABS = [
  { href: '/admin/dashboard/counseling', label: 'Overview' },
  { href: '/admin/dashboard/counseling/logs', label: 'History' },
]

/** Counseling's own navigation: neutral tabs with the family's underline, and New session as the main button. */
export function CounselingTabs() {
  const pathname = usePathname() ?? ''
  return (
    <div className="flex items-end justify-between gap-4 border-b border-slate-200">
      <nav aria-label="Counseling" className="flex">
        {TABS.map((tab) => {
          const active = pathname === tab.href
          return (
            <Link key={tab.href} href={tab.href} aria-current={active ? 'page' : undefined} className={tabClass(active)}>
              {tab.label}
            </Link>
          )
        })}
      </nav>
      <Link href="/admin/dashboard/counseling/new-session" className={`${paper.button} mb-2 gap-2`}>
        <PlusCircle className="h-4 w-4" aria-hidden="true" />
        New session
      </Link>
    </div>
  )
}
