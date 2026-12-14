import { ReactNode } from 'react'
import { cookies } from 'next/headers'
import { Sidebar } from '@/components/Sidebar'
import { SIDEBAR_COOKIE } from '@/lib/sidebar'
import { Sun, Users, CheckSquare, MessageSquare, ClipboardList, HeartHandshake, Menu } from 'lucide-react'
import { FamilyBar, InstituteLine } from '@/components/FamilyBar'
import { NavLink } from '@/components/NavLink'
import { PageTitle } from '@/components/PageTitle'
import { AccountRow } from '@/components/AccountRow'
import { createClient } from '@/utils/supabase/server'
import { getAdminNavCounts } from '@/lib/today'

const TITLES = {
  '/admin/dashboard': 'Today',
  '/admin/students': 'Students',
  '/admin/mabbeppa': 'Mabbeppa',
  '/admin/action-plan': 'Action Plan',
  '/admin/english-hours': 'English Hours',
  '/admin/dashboard/counseling': 'Counseling',
}

type NavCounts = Awaited<ReturnType<typeof getAdminNavCounts>>

function GroupLabel({ children }: { children: ReactNode }) {
  return <p className="px-4 pb-1.5 pt-5 text-xs font-medium text-slate-500 group-data-[collapsed=true]/sidebar:hidden">{children}</p>
}

function AdminNavigation({ counts, mobile = false }: { counts: NavCounts; mobile?: boolean }) {
  return (
    <nav aria-label="Admin" className={mobile ? 'space-y-1 p-3' : 'flex-1 space-y-1 overflow-y-auto px-4 py-6 group-data-[collapsed=true]/sidebar:px-3'}>
      <NavLink href="/admin/dashboard" exact>
        <Sun aria-hidden="true" />
        Today
      </NavLink>
      <GroupLabel>Records</GroupLabel>
      <NavLink href="/admin/english-hours" count={counts.peerReports} countLabel="peer reports today">
        <MessageSquare aria-hidden="true" />
        English Hours
      </NavLink>
      <NavLink href="/admin/mabbeppa" count={counts.mabbeppaMissing} countLabel="areas with no report today" tone="attention">
        <ClipboardList aria-hidden="true" />
        Mabbeppa
      </NavLink>
      <NavLink href="/admin/action-plan">
        <CheckSquare aria-hidden="true" />
        Action Plan
      </NavLink>
      <NavLink href="/admin/dashboard/counseling" count={counts.followups} countLabel="follow-ups" tone="attention">
        <HeartHandshake aria-hidden="true" />
        Counseling
      </NavLink>
      <GroupLabel>People</GroupLabel>
      <NavLink href="/admin/students" count={counts.students} countLabel="students">
        <Users aria-hidden="true" />
        Students
      </NavLink>
    </nav>
  )
}

async function adminName(supabase: ReturnType<typeof createClient>) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return 'Admin'
  const { data } = await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle()
  return data?.full_name || 'Admin'
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = createClient()
  const [counts, name] = await Promise.all([getAdminNavCounts(supabase), adminName(supabase)])

  return (
    <div
      className="light flex min-h-dvh w-full bg-slate-50 text-slate-900 md:h-dvh md:min-h-0"
      style={{ colorScheme: 'light' }}
    >
      <Sidebar
        defaultCollapsed={cookies().get(SIDEBAR_COOKIE)?.value === 'collapsed'}
        header={<FamilyBar home="/admin/dashboard" />}
        footer={
          <>
            <AccountRow name={name} role="Admin" />
            <InstituteLine />
          </>
        }
      >
        <AdminNavigation counts={counts} />
      </Sidebar>

      <main className="flex min-h-dvh min-w-0 flex-1 flex-col overflow-hidden md:min-h-0">
        <header className="relative z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 md:px-8">
          <div className="md:hidden">
            <FamilyBar home="/admin/dashboard" variant="light" />
          </div>
          <PageTitle titles={TITLES} className="hidden text-lg font-semibold text-slate-950 md:block" />
          <details className="group relative md:hidden">
            <summary aria-label="Open navigation menu" className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-[10px] text-slate-700 hover:bg-slate-100 [&::-webkit-details-marker]:hidden">
              <Menu className="h-5 w-5" />
            </summary>
            <div className="absolute right-0 top-12 z-50 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-800 bg-slate-900 text-slate-200 shadow-lg">
              <AdminNavigation counts={counts} mobile />
              <div className="border-t border-slate-800 p-3">
                <AccountRow name={name} role="Admin" />
              </div>
            </div>
          </details>
        </header>
        <div className="min-h-0 flex-1 overflow-auto bg-slate-50 p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
