import { ReactNode } from 'react'
import Link from 'next/link'
import { LayoutDashboard, Users, CheckSquare, MessageSquare, ClipboardList, HeartHandshake, Menu } from 'lucide-react'
import { SignOutButton } from '@/components/SignOutButton'
import { Logo } from '@/components/Logo'
import { HrefAppsLink } from '@/components/HrefAppsLink'

const navLinkClass = 'flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-slate-800 hover:text-white'

function AdminNavigation({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav className={mobile ? 'space-y-1 p-3' : 'flex-1 space-y-2 overflow-y-auto px-4 py-6'}>
      <Link href="/admin/dashboard" className={navLinkClass}>
        <LayoutDashboard className="mr-3 h-5 w-5 text-brand-400" />
        Dashboard
      </Link>
      <Link href="/admin/students" className={navLinkClass}>
        <Users className="mr-3 h-5 w-5 text-indigo-400" />
        Students
      </Link>
      <p className="px-4 pb-2 pt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Portals</p>
      <Link href="/admin/mabbeppa" className={navLinkClass}>
        <ClipboardList className="mr-3 h-5 w-5 text-teal-400" />
        Mabbeppa
      </Link>
      <Link href="/admin/action-plan" className={navLinkClass}>
        <CheckSquare className="mr-3 h-5 w-5 text-emerald-400" />
        Action Plan
      </Link>
      <Link href="/admin/english-hours" className={navLinkClass}>
        <MessageSquare className="mr-3 h-5 w-5 text-purple-400" />
        English Hours
      </Link>
      <Link href="/admin/dashboard/counseling" className={navLinkClass}>
        <HeartHandshake className="mr-3 h-5 w-5 text-pink-400" />
        Counseling
      </Link>
    </nav>
  )
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex min-h-dvh w-full bg-slate-50 text-slate-900 md:h-dvh md:min-h-0"
      style={{ colorScheme: 'light' }}
    >
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-900 text-slate-300 shadow-xl md:flex">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-6">
          <Logo />
          <HrefAppsLink className="text-slate-300" />
        </div>
        <AdminNavigation />
        <div className="border-t border-slate-800 p-4">
          <SignOutButton />
        </div>
      </aside>

      <main className="flex min-h-dvh min-w-0 flex-1 flex-col overflow-hidden md:min-h-0">
        <header className="relative z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6 md:px-8">
          <div className="flex items-center gap-3 md:hidden">
            <Logo variant="light" />
            <HrefAppsLink className="h-10 w-10 text-slate-700 hover:bg-slate-100" />
          </div>
          <h1 className="hidden text-xl font-semibold text-slate-800 md:block">Admin Dashboard</h1>
          <details className="group relative md:hidden">
            <summary aria-label="Open navigation menu" className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 [&::-webkit-details-marker]:hidden">
              <Menu className="h-5 w-5" />
            </summary>
            <div className="absolute right-0 top-12 z-50 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-slate-900 text-slate-200 shadow-xl">
              <AdminNavigation mobile />
              <div className="border-t border-slate-800 p-3">
                <SignOutButton />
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
