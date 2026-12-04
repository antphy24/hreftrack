import { ReactNode } from 'react'
import Link from 'next/link'
import { LayoutDashboard, CheckSquare, MessageSquare, ClipboardList, Menu } from 'lucide-react'
import { SignOutButton } from '@/components/SignOutButton'
import { Logo } from '@/components/Logo'
import { HrefAppsLink } from '@/components/HrefAppsLink'

function StudentNavigation({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav className={mobile ? 'space-y-1 p-3' : 'flex-1 space-y-2 overflow-y-auto px-4 py-6'}>
      <Link href="/student/dashboard" className="group flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-all hover:bg-slate-800 hover:text-white">
        <LayoutDashboard className="mr-3 h-5 w-5 text-brand-400 transition-transform group-hover:scale-110" />
        Dashboard
      </Link>
      <p className="px-4 pb-2 pt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Your Tasks</p>
      <Link href="/student/mabbeppa" className="group flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-all hover:bg-slate-800 hover:text-white">
        <ClipboardList className="mr-3 h-5 w-5 text-teal-400 transition-transform group-hover:scale-110" />
        Mabbeppa Report
      </Link>
      <Link href="/student/action-plan" className="group flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-all hover:bg-slate-800 hover:text-white">
        <CheckSquare className="mr-3 h-5 w-5 text-emerald-400 transition-transform group-hover:scale-110" />
        Action Plan
      </Link>
      <Link href="/student/english-hours" className="group flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-all hover:bg-slate-800 hover:text-white">
        <MessageSquare className="mr-3 h-5 w-5 text-purple-400 transition-transform group-hover:scale-110" />
        English Hours
      </Link>
    </nav>
  )
}

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full bg-slate-950 text-slate-200 md:h-dvh md:min-h-0">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900 shadow-2xl md:flex">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-6">
          <Logo />
          <HrefAppsLink className="text-slate-300" />
        </div>
        <StudentNavigation />
        <div className="border-t border-slate-800 p-4">
          <SignOutButton />
        </div>
      </aside>

      <main className="relative flex min-h-dvh min-w-0 flex-1 flex-col overflow-hidden md:min-h-0">
        <div className="pointer-events-none absolute left-[-10%] top-[-10%] h-96 w-96 rounded-full bg-brand-500/10 blur-[100px] mix-blend-screen" />
        <div className="pointer-events-none absolute bottom-[-10%] right-[-10%] h-96 w-96 rounded-full bg-purple-500/10 blur-[100px] mix-blend-screen" />

        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/80 px-4 backdrop-blur-md sm:px-6 md:px-8">
          <div className="flex items-center gap-3 md:hidden">
            <Logo />
            <HrefAppsLink className="h-10 w-10 text-slate-200 hover:bg-slate-800" />
          </div>
          <h1 className="hidden text-xl font-semibold text-white md:block">Student Dashboard</h1>
          <details className="group relative md:hidden">
            <summary aria-label="Open navigation menu" className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800 [&::-webkit-details-marker]:hidden">
              <Menu className="h-5 w-5" />
            </summary>
            <div className="absolute right-0 top-12 z-50 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-700 bg-slate-900 text-slate-200 shadow-xl">
              <StudentNavigation mobile />
              <div className="border-t border-slate-800 p-3">
                <SignOutButton />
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
