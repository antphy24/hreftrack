'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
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
    return { error: 'This account does not have access to HreFTrack. Ask your teacher.' }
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

/** Student tab: the student's NIS. */
export async function studentLogin(formData: FormData) {
  const nis = formData.get('nis')?.toString().trim()
  const password = formData.get('password')?.toString()

  if (!nis) return { error: 'Please type your NIS' }
  if (!password) return { error: 'Please enter your password' }

  return signInAndRoute(loginEmailOf(nis), password, 'Wrong NIS or password')
}
