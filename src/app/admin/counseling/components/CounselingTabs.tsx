'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Plus } from 'lucide-react'
import { paper } from '@/lib/ui'

const TABS = [
  { href: '/admin/counseling', label: 'Overview' },
  { href: '/admin/counseling/history', label: 'History' },
]

/**
 * Counseling's own navigation: neutral tabs with the family's underline, and New session as the main button.
 * No negative margin and overflow-y hidden, so a narrow window shows no small vertical scrollbar on the row.
 */
export function CounselingTabs() {
  const pathname = usePathname() ?? ''
  return (
    <div className="flex items-end justify-between gap-4 border-b border-border">
      <nav aria-label="Counseling" className="custom-scrollbar flex gap-1 overflow-x-auto overflow-y-hidden">
        {TABS.map((tab) => {
          const active = pathname === tab.href
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={`shrink-0 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
                active ? 'border-brand-600 dark:border-brand-400 text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </Link>
          )
        })}
      </nav>
      {pathname !== '/admin/counseling/new' && (
        <Link href="/admin/counseling/new" className={`${paper.button} mb-2 shrink-0 gap-2`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New session
        </Link>
      )}
    </div>
  )
}
