import { createAdminClient } from '@/utils/supabase/admin'
import { LoginPageClient } from './LoginPageClient'

export const dynamic = 'force-dynamic'

export default async function LoginPage() {
  const supabase = createAdminClient()
  // Names only: NIS numbers are no longer sent to the login page.
  const { data: students } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('role', 'student')
    .order('full_name', { ascending: true })

  return <LoginPageClient students={students || []} />
}
