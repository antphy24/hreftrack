import { ReactNode } from 'react'
import { cookies, headers } from 'next/headers'
import { Sidebar } from '@/components/Sidebar'
import { SIDEBAR_COOKIE } from '@/lib/sidebar'
import { LayoutDashboard, CheckSquare, MessageSquare, ClipboardList, KeyRound, Menu } from 'lucide-react'
import { SignOutButton } from '@/components/SignOutButton'
import { FamilyBar, InstituteLine } from '@/components/FamilyBar'
import { NavLink } from '@/components/NavLink'
import { PageTitle } from '@/components/PageTitle'
import { originFrom, portalPasswordUrl } from '@/lib/portal'

const TITLES = {
  '/student/dashboard': 'Dashboard',
  '/student/mabbeppa': 'Mabbeppa Report',
  '/student/action-plan': 'Action Plan',
  '/student/english-hours': 'English Hours',
}

/**
 * Account actions at the foot of the navigation: change password (at the portal, which changes it in every HreF app
 * and sends the student back to the dashboard), then log out.
 */
function AccountLinks() {
  const origin = originFrom(headers())
  return (
    <div className="space-y-1">
      <NavLink href={portalPasswordUrl(origin ? `${origin}/student/dashboard` : undefined)}>
        <KeyRound aria-hidden="true" />
        Change password
      </NavLink>
      <SignOutButton />
    </div>
  )
}

function StudentNavigation({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav aria-label="Student" className={mobile ? 'space-y-1 p-3' : 'flex-1 space-y-1 overflow-y-auto px-4 py-6 group-data-[collapsed=true]/sidebar:px-3'}>
      <NavLink href="/student/dashboard">
        <LayoutDashboard aria-hidden="true" />
        Dashboard
      </NavLink>
      <p className="px-4 pb-1.5 pt-5 text-xs font-medium text-slate-500 group-data-[collapsed=true]/sidebar:hidden">Your tasks</p>
      <NavLink href="/student/mabbeppa">
        <ClipboardList aria-hidden="true" />
        Mabbeppa Report
      </NavLink>
      <NavLink href="/student/action-plan">
        <CheckSquare aria-hidden="true" />
        Action Plan
      </NavLink>
      <NavLink href="/student/english-hours">
        <MessageSquare aria-hidden="true" />
        English Hours
      </NavLink>
    </nav>
  )
}

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <div className="dark flex min-h-dvh w-full bg-slate-950 text-slate-200 md:h-dvh md:min-h-0" style={{ colorScheme: 'dark' }}>
      <Sidebar
        defaultCollapsed={cookies().get(SIDEBAR_COOKIE)?.value === 'collapsed'}
        header={<FamilyBar home="/student/dashboard" />}
        footer={
          <>
            <AccountLinks />
            <InstituteLine />
          </>
        }
      >
        <StudentNavigation />
      </Sidebar>

      <main className="relative flex min-h-dvh min-w-0 flex-1 flex-col overflow-hidden md:min-h-0">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-4 sm:px-6 md:px-8">
          <div className="md:hidden">
            <FamilyBar home="/student/dashboard" />
          </div>
          <PageTitle titles={TITLES} className="hidden text-lg font-semibold text-white md:block" />
          <details className="group relative md:hidden">
            <summary aria-label="Open navigation menu" className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-[10px] text-slate-200 hover:bg-slate-800 [&::-webkit-details-marker]:hidden">
              <Menu className="h-5 w-5" />
            </summary>
            <div className="absolute right-0 top-12 z-50 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-700 bg-slate-900 text-slate-200 shadow-lg">
              <StudentNavigation mobile />
              <div className="border-t border-slate-800 p-3">
                <AccountLinks />
              </div>
            </div>
          </details>
        </header>
        <div className="relative z-10 min-h-0 flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
