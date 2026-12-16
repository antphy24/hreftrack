'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  GraduationCap,
  HeartHandshake,
  Languages,
  ListChecks,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Sun,
  X,
  type LucideIcon,
} from 'lucide-react'
import { AccountMenu } from './AccountMenu'
import { FamilyBar, InstituteMark } from './FamilyBar'
import { ThemeToggle } from './ThemeToggle'
import { cn } from '@/lib/utils'
import { SIDEBAR_COOKIE } from '@/lib/sidebar'

type CountKey = 'peerReports' | 'mabbeppaMissing' | 'followups' | 'actionPlanLeft' | 'mabbeppaLeft'
type Item = { href: string; label: string; icon: LucideIcon; exact?: boolean; count?: CountKey }
type Group = { label?: string; items: Item[] }

/** What each count means, for the tooltip and screen readers. "attention" counts are work that waits (amber). */
const COUNTS: Record<CountKey, { text: (n: number) => string; tone: 'neutral' | 'attention' }> = {
  peerReports: { text: (n) => `${n} peer ${n === 1 ? 'report' : 'reports'} today`, tone: 'neutral' },
  mabbeppaMissing: { text: (n) => `${n} ${n === 1 ? 'area' : 'areas'} not reported today`, tone: 'attention' },
  followups: { text: (n) => `${n} open ${n === 1 ? 'follow-up' : 'follow-ups'}`, tone: 'attention' },
  actionPlanLeft: { text: (n) => `${n} ${n === 1 ? 'item' : 'items'} left today`, tone: 'neutral' },
  mabbeppaLeft: { text: (n) => `${n} ${n === 1 ? 'report' : 'reports'} to send today`, tone: 'attention' },
}

/** Admin: today first, then the three programs, then the people. */
const ADMIN_GROUPS: Group[] = [
  { items: [{ href: '/admin/dashboard', label: 'Today', icon: Sun, exact: true }] },
  {
    label: 'Programs',
    items: [
      { href: '/admin/english-hours', label: 'English Hours', icon: Languages, count: 'peerReports' },
      { href: '/admin/action-plan', label: 'Action Plan', icon: ListChecks },
      { href: '/admin/mabbeppa', label: 'Mabbeppa', icon: Sparkles, count: 'mabbeppaMissing' },
    ],
  },
  {
    label: 'People',
    items: [
      { href: '/admin/students', label: 'Students', icon: GraduationCap },
      { href: '/admin/counseling', label: 'Counseling', icon: HeartHandshake, count: 'followups' },
    ],
  },
]

/** Student: today first, then the three daily reports. */
const STUDENT_GROUPS: Group[] = [
  { items: [{ href: '/student/dashboard', label: 'Today', icon: Sun, exact: true }] },
  {
    label: 'My reports',
    items: [
      { href: '/student/english-hours', label: 'English Hours', icon: Languages },
      { href: '/student/action-plan', label: 'Action Plan', icon: ListChecks, count: 'actionPlanLeft' },
      { href: '/student/mabbeppa', label: 'Mabbeppa', icon: Sparkles, count: 'mabbeppaLeft' },
    ],
  },
]

const ROLE = {
  admin: { groups: ADMIN_GROUPS, home: '/admin/dashboard', label: 'Admin' },
  student: { groups: STUDENT_GROUPS, home: '/student/dashboard', label: 'Student' },
}

export type AppSidebarProps = {
  role: keyof typeof ROLE
  name: string
  loginId: string | null
  changePasswordHref: string
  initialCollapsed: boolean
  counts?: Partial<Record<CountKey, number>>
}

function isActive(item: Item, pathname: string) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + '/')
}

const iconButton =
  'flex size-9 shrink-0 items-center justify-center rounded-[10px] text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

/**
 * The signed-in navigation for admins and students, built like HreFCode's and HreFAstro's so the HreF apps share
 * one sidebar: on desktop a 16.5rem sidebar that collapses to a 4.25rem icon rail (remembered in a cookie), on phones
 * a drawer behind a menu button in a slim top bar. The page makes room for it with the body padding in globals.css.
 */
export function AppSidebar(props: AppSidebarProps) {
  const role = ROLE[props.role]
  const pathname = usePathname() ?? ''
  const [collapsed, setCollapsed] = useState(props.initialCollapsed)
  // The page's left padding only animates after a toggle, not when the sidebar first appears.
  const [animate, setAnimate] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)
  const closeButton = useRef<HTMLButtonElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)

  // Following a link closes the drawer.
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setDrawer(false)
  }

  useEffect(() => {
    if (!drawer) return
    const button = menuButton.current
    closeButton.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawer(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      button?.focus()
    }
  }, [drawer])

  const rail = collapsed

  const toggle = () => {
    const next = !collapsed
    setAnimate(true)
    setCollapsed(next)
    document.cookie = `${SIDEBAR_COOKIE}=${next ? 'collapsed' : 'open'}; path=/; max-age=31536000; samesite=lax`
  }

  return (
    <>
      {/* Phones and tablets: a slim top bar with a menu button. */}
      <header className="sticky top-0 z-40 flex h-14 w-full items-center gap-2 border-b bg-card px-3 lg:hidden">
        <button
          ref={menuButton}
          type="button"
          onClick={() => setDrawer(true)}
          aria-label="Open menu"
          aria-expanded={drawer}
          aria-controls="app-drawer"
          className={iconButton}
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
        <FamilyBar home={role.home} />
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <AccountMenu name={props.name} loginId={props.loginId} role={role.label} changePasswordHref={props.changePasswordHref} />
        </div>
      </header>

      <div
        id="app-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cn('fixed inset-0 z-50 lg:hidden', drawer ? 'visible' : 'invisible')}
      >
        <div
          aria-hidden="true"
          onClick={() => setDrawer(false)}
          className={cn(
            'absolute inset-0 bg-foreground/30 motion-safe:transition-opacity motion-safe:duration-150',
            drawer ? 'opacity-100' : 'opacity-0'
          )}
        />
        <div
          className={cn(
            'absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r bg-card shadow-xl motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-[var(--ease-standard)]',
            drawer ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <SidebarBody
            {...props}
            pathname={pathname}
            rail={false}
            action={
              <button ref={closeButton} type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className={iconButton}>
                <X className="size-5" aria-hidden="true" />
              </button>
            }
          />
        </div>
      </div>

      {/* Desktop. */}
      <aside
        aria-label="Main navigation"
        data-app-sidebar={rail ? 'collapsed' : 'expanded'}
        data-animate={animate ? '' : undefined}
        className={cn(
          'fixed inset-y-0 left-0 z-50 hidden flex-col border-r bg-card lg:flex',
          'motion-safe:transition-[width] motion-safe:duration-150 motion-safe:ease-[var(--ease-standard)]',
          rail ? 'w-[4.25rem]' : 'w-[16.5rem]'
        )}
      >
        <SidebarBody
          {...props}
          pathname={pathname}
          rail={rail}
          action={
            <button
              type="button"
              onClick={toggle}
              aria-label={rail ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!rail}
              title={rail ? 'Expand sidebar' : 'Collapse sidebar'}
              className={iconButton}
            >
              {rail ? <PanelLeftOpen className="size-[18px]" aria-hidden="true" /> : <PanelLeftClose className="size-[18px]" aria-hidden="true" />}
            </button>
          }
        />
      </aside>
    </>
  )
}

function SidebarBody({
  role: roleName,
  rail,
  action,
  pathname,
  counts = {},
  name,
  loginId,
  changePasswordHref,
}: AppSidebarProps & { rail: boolean; action: React.ReactNode; pathname: string }) {
  const role = ROLE[roleName]
  return (
    <>
      {rail ? (
        <div className="flex shrink-0 flex-col items-center gap-1 pb-2 pt-3.5">
          <a
            href="https://href.institute"
            aria-label="All HreF apps"
            title="All HreF apps"
            className="flex size-9 items-center justify-center rounded-[10px] text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <InstituteMark className="size-6" />
          </a>
          {action}
        </div>
      ) : (
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 pl-3.5 pr-3">
          <FamilyBar home={role.home} />
          {action}
        </div>
      )}

      <nav aria-label={role.label} className={cn('flex-1 px-3 pb-3', rail ? 'overflow-visible' : 'custom-scrollbar overflow-y-auto')}>
        {role.groups.map((group, i) => (
          <div key={group.label ?? 'today'}>
            {i > 0 ? (
              rail ? (
                <div aria-hidden="true" className="mx-auto my-2.5 h-px w-6 bg-border" />
              ) : (
                <div className="px-2.5 pb-1 pt-4 text-xs font-medium text-muted-foreground">{group.label}</div>
              )
            ) : (
              <div className="h-2" />
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.href}>
                  <NavRow item={item} rail={rail} active={isActive(item, pathname)} count={item.count ? counts[item.count] ?? 0 : 0} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cn('shrink-0 space-y-1 border-t p-3', rail && 'flex flex-col items-center')}>
        <div className={cn('flex items-center gap-1.5', rail && 'flex-col')}>
          <div className={cn('min-w-0', !rail && 'flex-1')}>
            <AccountMenu
              name={name}
              loginId={loginId}
              role={role.label}
              changePasswordHref={changePasswordHref}
              variant={rail ? 'rail' : 'row'}
            />
          </div>
          <ThemeToggle />
        </div>
      </div>
    </>
  )
}

function NavRow({ item, rail, active, count }: { item: Item; rail: boolean; active: boolean; count: number }) {
  const Icon = item.icon
  const meta = item.count ? COUNTS[item.count] : null
  const countText = meta && count > 0 ? meta.text(count) : null
  const attention = meta?.tone === 'attention'
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group/item relative flex h-9 items-center gap-3 rounded-[10px] text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        rail ? 'w-10 justify-center' : 'px-2.5',
        // HreF family active state: full text colour on the muted surface, a 2px brand line on the leading edge.
        active
          ? 'bg-muted font-semibold text-foreground before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-brand dark:before:bg-brand-400'
          : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
      )}
    >
      <Icon className={cn('size-[18px] shrink-0', active ? 'text-foreground' : 'text-muted-foreground group-hover/item:text-foreground')} aria-hidden="true" />
      <span className={cn(rail ? 'sr-only' : 'min-w-0 flex-1 truncate')}>{item.label}</span>
      {countText ? (
        rail ? (
          <span
            aria-hidden="true"
            className={cn('absolute right-1.5 top-1.5 size-2 rounded-full ring-2 ring-card', attention ? 'bg-warning' : 'bg-muted-foreground')}
          />
        ) : (
          <span
            aria-hidden="true"
            title={countText}
            className={cn(
              'min-w-5 rounded-full px-1.5 text-center text-xs font-semibold leading-5 tabular-nums',
              attention ? 'bg-warning-soft text-warning-foreground' : 'bg-muted text-muted-foreground ring-1 ring-inset ring-border'
            )}
          >
            {count > 99 ? '99+' : count}
          </span>
        )
      ) : null}
      {countText ? <span className="sr-only">: {countText}</span> : null}
      {rail ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background opacity-0 shadow-md transition-opacity duration-150 group-hover/item:opacity-100 group-focus-visible/item:opacity-100"
        >
          {item.label}
          {countText ? ` · ${countText}` : ''}
        </span>
      ) : null}
    </Link>
  )
}
