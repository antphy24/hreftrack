'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { SIDEBAR_COOKIE } from '@/lib/sidebar'
import { RailTooltip } from '@/components/NavLink'

const CollapsedContext = createContext(false)

/** True inside a collapsed desktop sidebar. */
export function useSidebarCollapsed() {
  return useContext(CollapsedContext)
}

/**
 * The desktop sidebar (Night). It can be collapsed to an icon rail; the choice is kept in a cookie so the server
 * renders the same width on the next visit, with no jump. The collapse button sits in the header, at the right of
 * the family bar (under the mark on the rail), as in the other HreF apps. Labels stay in the page for screen
 * readers when collapsed, and show as tooltips on hover. The rail does not clip, so those tooltips can overhang it.
 */
export function Sidebar({
  defaultCollapsed = false,
  header,
  footer,
  children,
}: {
  defaultCollapsed?: boolean
  header: ReactNode
  footer: ReactNode
  children: ReactNode
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)

  function toggle() {
    const next = !collapsed
    setCollapsed(next)
    document.cookie = `${SIDEBAR_COOKIE}=${next ? 'collapsed' : 'open'}; path=/; max-age=31536000; samesite=lax`
  }

  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose
  const label = collapsed ? 'Expand sidebar' : 'Collapse sidebar'

  return (
    <CollapsedContext.Provider value={collapsed}>
      <aside
        data-collapsed={collapsed}
        className={`group/sidebar relative z-30 hidden shrink-0 flex-col border-r border-slate-800 bg-slate-900 text-slate-300 transition-[width] duration-150 ease-out md:flex ${
          collapsed ? 'w-[4.25rem]' : 'w-64 overflow-hidden'
        }`}
      >
        <div
          className={`flex shrink-0 border-b border-slate-800 ${
            collapsed ? 'flex-col items-center gap-1.5 py-3' : 'h-16 items-center justify-between gap-2 pl-3.5 pr-3'
          }`}
        >
          {header}
          <button
            type="button"
            onClick={toggle}
            aria-expanded={!collapsed}
            aria-label={label}
            className="group/item relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-slate-500 transition-colors duration-150 hover:bg-slate-800/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
            <RailTooltip text={label} />
          </button>
        </div>
        {children}
        <div className="shrink-0 border-t border-slate-800 p-3">{footer}</div>
      </aside>
    </CollapsedContext.Provider>
  )
}
