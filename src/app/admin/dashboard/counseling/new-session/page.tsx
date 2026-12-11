import { getStudentProfiles } from '@/lib/actions/counseling'
import { createAdminClient } from '@/utils/supabase/admin'
import SessionForm from './SessionForm'

export const dynamic = 'force-dynamic'

export default async function NewSessionPage() {
  const students = await getStudentProfiles()

  // Each student's class from the school's class list (HreF Institute), so it is not typed again here.
  const classes: Record<string, string> = {}
  if (students.length) {
    const { data } = await createAdminClient()
      .schema('core')
      .from('people')
      .select('auth_user_id, class_or_unit')
      .in('auth_user_id', students.map((s) => s.id))
    for (const row of (data ?? []) as { auth_user_id: string; class_or_unit: string | null }[]) {
      if (row.class_or_unit) classes[row.auth_user_id] = row.class_or_unit
    }
  }

  return (
    <div className="py-6">
      <SessionForm students={students} classes={classes} />
    </div>
  )
}
