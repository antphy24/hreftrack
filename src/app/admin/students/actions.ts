'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { revalidatePath } from 'next/cache'
import { LOGIN_DOMAIN, loginIdOf, newFirstPassword } from '@/lib/login-id'

/*
 * Students now share one href.institute login across the apps (href-school project).
 * Adding a student to Track reuses their login if they already have one; removing a student takes away
 * Track access only. Their login, their other apps and their Track history stay.
 */

/** Verifies the current user is a Track admin (core.app_access, via track.is_admin()). */
async function requireAdmin() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated', user: null, supabase }

  const { data: isAdmin } = await supabase.rpc('is_admin')
  if (isAdmin !== true) return { error: 'Forbidden: admin access required', user: null, supabase }

  return { error: null, user, supabase }
}

/**
 * Gives one student Track access, creating their shared login if they have none yet.
 * Returns the first password only when a new login was made.
 */
async function addOne(fullName: string, nis: string): Promise<{ password?: string; existing?: boolean; error?: string }> {
  const admin = createAdminClient()
  const core = admin.schema('core')
  const lid = loginIdOf(nis)
  if (!lid) return { error: `NIS "${nis}" has no letters or digits.` }

  // 1. Person in the shared list
  let { data: person } = await core.from('people').select('id, auth_user_id, full_name, id_as_written, status').eq('login_id', lid).maybeSingle()
  if (person?.status && person.status !== 'active') return { error: `${person.full_name} (${nis}) is marked as having left school.` }
  if (!person) {
    const { data, error } = await core.from('people')
      .insert({ login_id: lid, id_as_written: nis, kind: 'student', full_name: fullName })
      .select('id, auth_user_id, full_name, id_as_written, status').single()
    if (error) return { error: `${nis}: ${error.message}` }
    person = data
  }

  // 2. Shared login
  let authId = person!.auth_user_id as string | null
  let password: string | undefined
  if (!authId) {
    password = newFirstPassword()
    const { data, error } = await admin.auth.admin.createUser({
      email: `${lid}@${LOGIN_DOMAIN}`,
      password,
      email_confirm: true,
      user_metadata: { full_name: person!.full_name },
      app_metadata: { person_login_id: lid, kind: 'student', must_change_password: true },
    })
    if (error || !data.user) return { error: `${nis}: ${error?.message ?? 'could not create the login'}` }
    authId = data.user.id
    await core.from('people').update({ auth_user_id: authId }).eq('id', person!.id)
  }

  // 3. Track access + Track profile (name and NIS from the shared list)
  await core.from('app_access').upsert({ person_id: person!.id, app: 'track', role: 'student' }, { onConflict: 'person_id,app' })
  const { error: profileError } = await admin.from('profiles').upsert({
    id: authId,
    role: 'student',
    full_name: person!.full_name,
    nis: person!.id_as_written,
    ...(password ? { needs_password_change: true } : {}),
  }, { onConflict: 'id' })
  if (profileError) return { error: `${nis}: ${profileError.message}` }

  return password ? { password } : { existing: true }
}

export async function createStudent(formData: FormData) {
  const { error: authError } = await requireAdmin()
  if (authError) return { error: authError }

  const fullName = formData.get('fullName')?.toString().trim()
  const nis = formData.get('nis')?.toString().trim()
  if (!fullName || fullName.length < 2 || fullName.length > 100) return { error: 'Full name must be between 2 and 100 characters.' }
  if (!nis || nis.length < 3 || nis.length > 20) return { error: 'NIS must be between 3 and 20 characters.' }

  const res = await addOne(fullName, nis)
  if (res.error) return { error: res.error }

  revalidatePath('/admin/students')
  revalidatePath('/login')
  // password is undefined when the student already had an href.institute login (they keep their password)
  return { password: res.password, existing: res.existing === true }
}

/** Takes the student off Track. Their login, other apps and Track history are kept. */
export async function deleteStudent(formData: FormData) {
  const { error: authError } = await requireAdmin()
  if (authError) throw new Error(authError)

  const id = formData.get('id')?.toString().trim()
  if (!id) throw new Error('Student ID is required')

  const admin = createAdminClient()
  const { error } = await admin.from('profiles').update({ role: 'removed' }).eq('id', id).eq('role', 'student')
  if (error) throw new Error(error.message)

  const core = admin.schema('core')
  const { data: person } = await core.from('people').select('id').eq('auth_user_id', id).maybeSingle()
  if (person) await core.from('app_access').delete().eq('person_id', person.id).eq('app', 'track')

  revalidatePath('/admin/students')
  revalidatePath('/login')
}

/** Resets the student's shared login (used by all apps) to a random password; they must change it at next sign-in. */
export async function updateStudentPassword(formData: FormData) {
  const { error: authError, supabase } = await requireAdmin()
  if (authError) return { error: authError }

  const id = formData.get('id') as string
  const { data: profile, error: profileFetchError } = await supabase.from('profiles').select('id').eq('id', id).eq('role', 'student').single()
  if (profileFetchError || !profile) return { error: 'Student not found.' }

  const newPassword = newFirstPassword()
  const admin = createAdminClient()
  const { data: current } = await admin.auth.admin.getUserById(id)
  const { error } = await admin.auth.admin.updateUserById(id, {
    password: newPassword,
    app_metadata: { ...(current?.user?.app_metadata ?? {}), must_change_password: true },
  })
  if (error) return { error: error.message }

  await admin.from('profiles').update({ needs_password_change: true }).eq('id', id)
  return { success: true, password: newPassword }
}

export async function bulkCreateStudents(students: { fullName: string, nis: string }[]) {
  const { error: authError } = await requireAdmin()
  if (authError) return { successCount: 0, errors: [authError] }

  if (!Array.isArray(students)) return { successCount: 0, errors: ['Invalid input format'] }
  if (students.length === 0) return { successCount: 0, errors: ['No students provided'] }
  if (students.length > 500) return { successCount: 0, errors: ['Maximum 500 students allowed per batch'] }

  let successCount = 0
  const errors: string[] = []
  // First passwords of the logins made now (random, shown once). Students who already had a login keep theirs.
  const created: { name: string; nis: string; password: string }[] = []
  for (const student of students) {
    const name = String(student.fullName ?? '').trim()
    const nis = String(student.nis ?? '').trim()
    const res = await addOne(name, nis)
    if (res.error) errors.push(res.error)
    else {
      successCount++
      if (res.password) created.push({ name, nis, password: res.password })
    }
  }

  revalidatePath('/admin/students')
  return { successCount, errors, created }
}

/** Takes every student off Track (logins, other apps and history are kept). */
export async function deleteAllStudents() {
  const { error: authError } = await requireAdmin()
  if (authError) throw new Error(authError)

  const admin = createAdminClient()
  const { data: students, error: fetchError } = await admin.from('profiles').select('id').eq('role', 'student')
  if (fetchError) throw new Error(`Failed to fetch students: ${fetchError.message}`)

  const ids = (students ?? []).map((s: { id: string }) => s.id)
  if (ids.length) {
    const { error } = await admin.from('profiles').update({ role: 'removed' }).in('id', ids)
    if (error) throw new Error(error.message)
    const core = admin.schema('core')
    const { data: people } = await core.from('people').select('id').in('auth_user_id', ids)
    const personIds = (people ?? []).map((p: { id: string }) => p.id)
    if (personIds.length) await core.from('app_access').delete().eq('app', 'track').eq('role', 'student').in('person_id', personIds)
  }

  revalidatePath('/admin/students')
  revalidatePath('/login')
}
