import { ReactNode } from 'react'
import { cookies, headers } from 'next/headers'
import { AppSidebar } from '@/components/AppSidebar'
import { PageTitle } from '@/components/PageTitle'
import { SIDEBAR_COOKIE } from '@/lib/sidebar'
import { createClient } from '@/utils/supabase/server'
import { getAdminNavCounts, schoolDateLabel } from '@/lib/today'
import { originFrom, portalPasswordUrl } from '@/lib/portal'
import { loginIdFromEmail } from '@/lib/login-id'

const TITLES = {
  '/admin/dashboard': 'Today',
  '/admin/students': 'Students',
  '/admin/mabbeppa': 'Mabbeppa',
  '/admin/action-plan': 'Action Plan',
  '/admin/english-hours': 'English Hours',
  '/admin/counseling': 'Counseling',
}

async function adminAccount(supabase: ReturnType<typeof createClient>) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { name: 'Admin', loginId: null }
  const { data } = await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle()
  return { name: data?.full_name || 'Admin', loginId: loginIdFromEmail(user.email) }
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = createClient()
  const [counts, account] = await Promise.all([getAdminNavCounts(supabase), adminAccount(supabase)])
  const origin = originFrom(headers())

  return (
    <>
      <AppSidebar
        role="admin"
        name={account.name}
        loginId={account.loginId}
        changePasswordHref={portalPasswordUrl(origin ? `${origin}/admin/dashboard` : undefined)}
        initialCollapsed={cookies().get(SIDEBAR_COOKIE)?.value === 'collapsed'}
        counts={counts}
      />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <PageTitle titles={TITLES} descriptions={{ '/admin/dashboard': schoolDateLabel() }} />
        {children}
      </main>
    </>
  )
}
