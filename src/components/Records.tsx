import Link from 'next/link'
import { Download, Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { hrefWith, PER_PAGE, RANGES, type RecordFilters } from '@/lib/records'
import { paper } from '@/lib/ui'

/**
 * Building blocks shared by the admin records pages (English Hours, Mabbeppa, Action Plan). Server components:
 * tabs are links (?tab=), filters are a plain GET form, so the address always says what is on screen.
 */

const motion = 'transition-colors duration-150 ease-out'

/**
 * The page's tab row. overflow-y-hidden and no negative margin keep a narrow window from showing a small vertical
 * scrollbar on the row (the HreFClass Admin tabs issue).
 */
export function PageTabs({ path, tabs, active }: { path: string; tabs: { value: string; label: string; count?: number }[]; active: string }) {
  return (
    <nav aria-label="Sections" className="custom-scrollbar flex gap-1 overflow-x-auto overflow-y-hidden border-b border-border">
      {tabs.map((tab, index) => {
        const current = tab.value === active
        return (
          <Link
            key={tab.value}
            href={index === 0 ? path : hrefWith(path, { tab: tab.value })}
            aria-current={current ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${motion} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
              current ? 'border-brand-600 dark:border-brand-400 text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
            {typeof tab.count === 'number' && tab.count > 0 && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums text-foreground">{tab.count}</span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

/** Range, search and Export CSV above a records table. */
export function RecordsToolbar({
  path,
  tab,
  filters,
  searchLabel,
  exportHref,
  hidden = {},
  children,
}: {
  path: string
  tab?: string
  filters: RecordFilters
  searchLabel: string
  exportHref?: string
  /** Other parameters the form keeps, such as a chosen student. */
  hidden?: Record<string, string | undefined>
  /** Extra filters, placed before Apply. */
  children?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
      <form action={path} method="get" className="flex flex-wrap items-center gap-2">
        {tab && <input type="hidden" name="tab" value={tab} />}
        {Object.entries(hidden).map(([name, value]) => (value ? <input key={name} type="hidden" name={name} value={value} /> : null))}
        <label className="sr-only" htmlFor="records-range">
          Dates
        </label>
        <select id="records-range" name="range" defaultValue={filters.range} className={paper.input}>
          {RANGES.map((range) => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="records-search">
          {searchLabel}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="records-search"
            type="search"
            name="q"
            defaultValue={filters.q}
            placeholder={searchLabel}
            className={`${paper.input} w-60 pl-9`}
          />
        </div>
        {children}
        <button type="submit" className={paper.secondary}>
          Apply
        </button>
      </form>
      {exportHref && (
        <a href={exportHref} className={paper.secondary} download>
          <Download className="mr-2 h-4 w-4" aria-hidden="true" />
          Export CSV
        </a>
      )}
    </div>
  )
}

/** "26–50 of 340" with previous and next links that keep the other parameters. */
export function Pager({ path, params, page, total }: { path: string; params: Record<string, string | undefined>; page: number; total: number }) {
  if (total === 0) return null
  const pages = Math.max(1, Math.ceil(total / PER_PAGE))
  const from = (page - 1) * PER_PAGE + 1
  const to = Math.min(page * PER_PAGE, total)
  const link = `inline-flex items-center rounded-[10px] border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground ${motion} hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`
  const off = 'inline-flex items-center rounded-[10px] border border-border px-3 py-1.5 text-sm font-medium text-muted-foreground'
  return (
    <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm text-muted-foreground">
      <span className="tabular-nums">
        {from > to ? `${total} total` : `${from}–${to} of ${total}`}
      </span>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={hrefWith(path, { ...params, page: page - 1 })} className={link}>
            Previous
          </Link>
        ) : (
          <span className={off}>Previous</span>
        )}
        {page < pages ? (
          <Link href={hrefWith(path, { ...params, page: page + 1 })} className={link}>
            Next
          </Link>
        ) : (
          <span className={off}>Next</span>
        )}
      </div>
    </div>
  )
}

/** A records table: unwrapped headers, horizontal scroll inside the card, an empty line when nothing matches. */
export function RecordsTable({ headers, empty, children, rows }: { headers: string[]; empty: string; children: ReactNode; rows: number }) {
  return (
    <div className="custom-scrollbar overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} className={`${paper.th} whitespace-nowrap`}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows === 0 ? (
            <tr>
              <td colSpan={headers.length} className="px-4 py-10 text-center text-muted-foreground">
                {empty}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  )
}

export const cell = {
  time: 'whitespace-nowrap px-4 py-3 tabular-nums text-muted-foreground',
  name: 'whitespace-nowrap px-4 py-3 font-medium text-foreground',
  text: 'px-4 py-3 text-foreground',
  muted: 'whitespace-nowrap px-4 py-3 text-muted-foreground',
}
