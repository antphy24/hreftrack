import { ReactNode } from 'react'
import { cookies, headers } from 'next/headers'
import { AppSidebar } from '@/components/AppSidebar'
import { PageTitle } from '@/components/PageTitle'
import { SIDEBAR_COOKIE } from '@/lib/sidebar'
import { createClient } from '@/utils/supabase/server'
import { schoolDateLabel } from '@/lib/today'
import { getStudentNavCounts } from '@/lib/student-today'
import { originFrom, portalPasswordUrl } from '@/lib/portal'
import { loginIdFromEmail } from '@/lib/login-id'

const TITLES = {
  '/student/dashboard': 'Today',
  '/student/mabbeppa': 'Mabbeppa',
  '/student/action-plan': 'Action Plan',
  '/student/english-hours': 'English Hours',
}

async function studentAccount(supabase: ReturnType<typeof createClient>) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { name: 'Student', loginId: null }
  const { data } = await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle()
  return { name: data?.full_name || 'Student', loginId: loginIdFromEmail(user.email) }
}

export default async function StudentLayout({ children }: { children: ReactNode }) {
  const supabase = createClient()
  const [account, counts] = await Promise.all([studentAccount(supabase), getStudentNavCounts(supabase)])
  const origin = originFrom(headers())
  const firstName = account.name === 'Student' ? '' : account.name.trim().split(/\s+/)[0]
  const date = schoolDateLabel()

  return (
    <>
      <AppSidebar
        role="student"
        name={account.name}
        loginId={account.loginId}
        changePasswordHref={portalPasswordUrl(origin ? `${origin}/student/dashboard` : undefined)}
        initialCollapsed={cookies().get(SIDEBAR_COOKIE)?.value === 'collapsed'}
        counts={counts}
      />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <PageTitle
          titles={TITLES}
          descriptions={{
            '/student/dashboard': firstName ? `${date}. Good to see you, ${firstName}.` : date,
            '/student/english-hours': 'Log the statement you practised and report a peer when needed.',
            '/student/action-plan': "Tick off the Adab items you practised today.",
            '/student/mabbeppa': 'Report on the cleaning areas you check.',
          }}
        />
        {children}
      </main>
    </>
  )
}
