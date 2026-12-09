'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { SIDEBAR_COOKIE } from '@/lib/sidebar'

const CollapsedContext = createContext(false)

/** True inside a collapsed desktop sidebar. NavLink uses it to add a tooltip when only the icon shows. */
export function useSidebarCollapsed() {
  return useContext(CollapsedContext)
}

/**
 * The desktop sidebar (Night). It can be collapsed to an icon rail; the choice is kept in a cookie so the server
 * renders the same width on the next visit, with no jump. Labels stay in the page for screen readers when collapsed.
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

  return (
    <CollapsedContext.Provider value={collapsed}>
      <aside
        data-collapsed={collapsed}
        className={`group/sidebar hidden shrink-0 flex-col overflow-hidden border-r border-slate-800 bg-slate-900 text-slate-300 transition-[width] duration-150 ease-out md:flex ${
          collapsed ? 'w-[4.5rem]' : 'w-64'
        }`}
      >
        <div className={`flex h-16 shrink-0 items-center border-b border-slate-800 ${collapsed ? 'justify-center px-2' : 'px-4'}`}>
          {header}
        </div>
        {children}
        <div className={`border-t border-slate-800 ${collapsed ? 'p-3' : 'p-4'}`}>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : undefined}
            className="mb-1 flex w-full items-center rounded-[10px] px-4 py-3 text-sm font-medium text-slate-300 transition-colors duration-150 hover:bg-slate-800/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:px-0"
          >
            <Icon className="mr-3 h-5 w-5 shrink-0 text-slate-400 group-data-[collapsed=true]/sidebar:mr-0" aria-hidden="true" />
            <span className="group-data-[collapsed=true]/sidebar:sr-only">Collapse sidebar</span>
          </button>
          {footer}
        </div>
      </aside>
    </CollapsedContext.Provider>
  )
}
