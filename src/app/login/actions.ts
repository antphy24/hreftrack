'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { loginEmailOf } from '@/lib/login-id'

/** Signs in with the shared href.institute login, then sends the person to their side of Track. */
async function signInAndRoute(email: string, password: string, wrongMessage: string) {
  const supabase = createClient()
  const { error, data } = await supabase.auth.signInWithPassword({ email, password })
  if (error || !data.user) return { error: wrongMessage }

  // Role comes from the database (track.profiles), never from cookies.
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, needs_password_change')
    .eq('id', data.user.id)
    .single()

  if (!profile || profile.role === 'removed') {
    await supabase.auth.signOut()
    return { error: 'This account does not have access to HreF Track. Ask your teacher.' }
  }

  if (profile.role === 'admin') redirect('/admin/dashboard')
  if (profile.needs_password_change) redirect('/student/change-password')
  redirect('/student/dashboard')
}

/** Admin tab: NIK (e.g. 2024 01 098) or an email address. */
export async function login(formData: FormData) {
  const id = formData.get('email')?.toString().trim()
  const password = formData.get('password')?.toString()
  if (!id || !password) return { error: 'Please enter your NIK and password' }
  return signInAndRoute(loginEmailOf(id), password, 'Wrong NIK or password')
}

/** Student tab: the name picked from the list (pid), or a typed NIS. */
export async function studentLogin(formData: FormData) {
  const pid = formData.get('pid')?.toString()
  const nis = formData.get('nis')?.toString().trim()
  const password = formData.get('password')?.toString()

  if (!pid && !nis) return { error: 'Please choose your name or type your NIS' }
  if (!password) return { error: 'Please enter your password' }

  let email: string
  if (nis) {
    email = loginEmailOf(nis)
  } else {
    // The list only holds names and ids; the login email is looked up here, on the server.
    const adminClient = createAdminClient()
    const { data: authUser, error } = await adminClient.auth.admin.getUserById(pid!)
    if (error || !authUser?.user?.email) return { error: 'Wrong name or password' }
    email = authUser.user.email
  }

  return signInAndRoute(email, password, nis ? 'Wrong NIS or password' : 'Wrong name or password')
}
