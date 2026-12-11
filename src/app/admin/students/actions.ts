'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { revalidatePath } from 'next/cache'
import { loginIdOf } from '@/lib/login-id'

/*
 * Accounts are made and managed in the Portal (href.institute → Manage people): one login per person for every
 * HreF app. Track only gives or takes away Track access to people already on the school list, through
 * core.set_access, which checks the rules and logs the change. Their login, other apps and Track history stay.
 */

/** Where Portal admins add people and reset passwords. */
const PORTAL_PEOPLE = 'https://href.institute/admin/people'

/** Verifies the current user is a Track admin (core.app_access, via track.is_admin()). */
async function requireAdmin() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated', user: null, supabase }

  const { data: isAdmin } = await supabase.rpc('is_admin')
  if (isAdmin !== true) return { error: 'Forbidden: admin access required', user: null, supabase }

  return { error: null, user, supabase }
}

/** Gives, keeps or takes away Track access (role null) through core.set_access, as the admin who clicked. */
async function setTrackAccess(personId: string, role: 'student' | null, actorId: string) {
  const admin = createAdminClient()
  const { error } = await admin.schema('core').rpc('set_access', { p_person: personId, p_app: 'track', p_role: role, p_actor: actorId })
  return error?.message ?? null
}

/**
 * Gives one person on the school list Track access as a student (an admin stays an admin), and makes their Track
 * profile. Nobody new is created here: someone not on the school list is added in the Portal first.
 */
async function addOne(nis: string, actorId: string): Promise<{ name?: string; error?: string }> {
  const admin = createAdminClient()
  const core = admin.schema('core')
  const lid = loginIdOf(nis)
  if (!lid) return { error: `NIS "${nis}" has no letters or digits.` }

  const { data: person } = await core.from('people').select('id, auth_user_id, full_name, id_as_written, status').eq('login_id', lid).maybeSingle()
  if (!person) return { error: `${nis} is not on the school list. Add them in the Portal first (${PORTAL_PEOPLE}/new).` }
  if (person.status !== 'active') return { error: `${person.full_name} (${nis}) is marked as having left school.` }
  if (!person.auth_user_id) return { error: `${person.full_name} (${nis}) has no login yet. Add them in the Portal first.` }

  const { data: current } = await core.from('app_access').select('role').eq('person_id', person.id).eq('app', 'track').maybeSingle()
  const role = current?.role === 'admin' ? 'admin' : 'student'
  if (!current) {
    const err = await setTrackAccess(person.id, 'student', actorId)
    if (err) return { error: `${nis}: ${err}` }
  }
  const { data: login } = await admin.auth.admin.getUserById(person.auth_user_id)
  const { error: profileError } = await admin.from('profiles').upsert({
    id: person.auth_user_id,
    role,
    full_name: person.full_name,
    nis: person.id_as_written,
    ...(login?.user?.app_metadata?.must_change_password === true ? { needs_password_change: true } : {}),
  }, { onConflict: 'id' })
  if (profileError) return { error: `${nis}: ${profileError.message}` }
  return { name: person.full_name }
}

export async function createStudent(formData: FormData) {
  const { error: authError, user } = await requireAdmin()
  if (authError || !user) return { error: authError ?? 'Not authenticated' }

  const nis = formData.get('nis')?.toString().trim()
  if (!nis || nis.length < 3 || nis.length > 20) return { error: 'NIS must be between 3 and 20 characters.' }

  const res = await addOne(nis, user.id)
  if (res.error) return { error: res.error }

  revalidatePath('/admin/students')
  revalidatePath('/login')
  return { name: res.name }
}

/** Takes the student off Track. Their login, other apps and Track history are kept. */
export async function deleteStudent(formData: FormData) {
  const { error: authError, user } = await requireAdmin()
  if (authError || !user) throw new Error(authError ?? 'Not authenticated')

  const id = formData.get('id')?.toString().trim()
  if (!id) throw new Error('Student ID is required')

  const admin = createAdminClient()
  const { data: person } = await admin.schema('core').from('people').select('id').eq('auth_user_id', id).maybeSingle()
  if (person) {
    const err = await setTrackAccess(person.id, null, user.id)
    if (err) throw new Error(err)
  }
  const { error } = await admin.from('profiles').update({ role: 'removed' }).eq('id', id).eq('role', 'student')
  if (error) throw new Error(error.message)

  revalidatePath('/admin/students')
  revalidatePath('/login')
}

/** Adds many people from the school list by NIS (the name column of the CSV is only for the coach's own reading). */
export async function bulkCreateStudents(students: { fullName: string, nis: string }[]) {
  const { error: authError, user } = await requireAdmin()
  if (authError || !user) return { successCount: 0, errors: [authError ?? 'Not authenticated'] }

  if (!Array.isArray(students)) return { successCount: 0, errors: ['Invalid input format'] }
  if (students.length === 0) return { successCount: 0, errors: ['No students provided'] }
  if (students.length > 500) return { successCount: 0, errors: ['Maximum 500 students allowed per batch'] }

  let successCount = 0
  const errors: string[] = []
  for (const student of students) {
    const nis = String(student.nis ?? '').trim()
    const res = await addOne(nis, user.id)
    if (res.error) errors.push(res.error)
    else successCount++
  }

  revalidatePath('/admin/students')
  return { successCount, errors }
}

/** Takes every student off Track (logins, other apps and history are kept). */
export async function deleteAllStudents() {
  const { error: authError, user } = await requireAdmin()
  if (authError || !user) throw new Error(authError ?? 'Not authenticated')

  const admin = createAdminClient()
  const { data: students, error: fetchError } = await admin.from('profiles').select('id').eq('role', 'student')
  if (fetchError) throw new Error(`Failed to fetch students: ${fetchError.message}`)

  const ids = (students ?? []).map((s: { id: string }) => s.id)
  if (ids.length) {
    const core = admin.schema('core')
    const { data: people } = await core.from('people').select('id').in('auth_user_id', ids)
    const personIds = (people ?? []).map((p: { id: string }) => p.id)
    const { data: studentRows } = personIds.length
      ? await core.from('app_access').select('person_id').eq('app', 'track').eq('role', 'student').in('person_id', personIds)
      : { data: [] }
    for (const row of (studentRows ?? []) as { person_id: string }[]) {
      const err = await setTrackAccess(row.person_id, null, user.id)
      if (err) throw new Error(err)
    }
    const { error } = await admin.from('profiles').update({ role: 'removed' }).in('id', ids)
    if (error) throw new Error(error.message)
  }

  revalidatePath('/admin/students')
  revalidatePath('/login')
}
