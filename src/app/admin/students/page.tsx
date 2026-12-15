import { Search } from 'lucide-react'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { Pager, RecordsTable, cell } from '@/components/Records'
import { cleanSearch, PER_PAGE, type SearchParams } from '@/lib/records'
import { DeleteFormButton } from '@/components/DeleteFormButton'
import { paper } from '@/lib/ui'
import { deleteStudent } from './actions'
import { AddStudentForm } from './AddStudentForm'
import { BulkAddStudentsForm } from './BulkAddStudentsForm'
import { PasswordInPortal } from './PasswordInPortal'
import { StudentsMoreMenu } from './StudentsMoreMenu'

export const dynamic = 'force-dynamic'

const PATH = '/admin/students'

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function StudentsPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient()
  // "query" was the old search parameter; keep old links working.
  const q = cleanSearch(first(searchParams.q) ?? first(searchParams.query))
  const parsed = Number.parseInt(first(searchParams.page) ?? '1', 10)
  const page = Number.isFinite(parsed) && parsed > 0 ? parsed : 1
  const from = (page - 1) * PER_PAGE

  let query = supabase.from('profiles').select('id, full_name, nis, created_at', { count: 'exact' }).eq('role', 'student')
  if (q) query = query.or(`full_name.ilike.*${q}*,nis.ilike.*${q}*`)
  const [{ data: students, count }, { count: total }] = await Promise.all([
    query.order('full_name').range(from, from + PER_PAGE - 1),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'student'),
  ])
  const list = (students ?? []) as { id: string; full_name: string; nis: string | null; created_at: string }[]

  // Each student's class from the school list (HreF Institute), read on the server only.
  const classes = new Map<string, string>()
  if (list.length) {
    const { data } = await createAdminClient()
      .schema('core')
      .from('people')
      .select('auth_user_id, class_or_unit')
      .in('auth_user_id', list.map((s) => s.id))
    for (const row of (data ?? []) as { auth_user_id: string; class_or_unit: string | null }[]) {
      if (row.class_or_unit) classes.set(row.auth_user_id, row.class_or_unit)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div className={paper.card}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
          <form action={PATH} method="get" className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="students-search">
              Search by name or NIS
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input id="students-search" type="search" name="q" defaultValue={q} placeholder="Search by name or NIS" className={`${paper.input} w-64 pl-9`} />
            </div>
            <button type="submit" className={paper.secondary}>
              Search
            </button>
          </form>
          <div className="flex items-center gap-2">
            <BulkAddStudentsForm />
            <AddStudentForm />
            <StudentsMoreMenu total={total ?? 0} />
          </div>
        </div>
        <RecordsTable
          headers={['Name', 'NIS', 'Class', 'Added', '']}
          empty={q ? 'No students match your search.' : 'No students yet. Add one, or import a list.'}
          rows={list.length}
        >
          {list.map((student) => (
            <tr key={student.id}>
              <td className={cell.name}>{student.full_name}</td>
              <td className={`${cell.muted} tabular-nums`}>{student.nis}</td>
              <td className={cell.muted}>{classes.get(student.id) ?? ''}</td>
              <td className={cell.time}>
                {new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Makassar', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(student.created_at))}
              </td>
              <td className="whitespace-nowrap px-4 py-1.5 text-right">
                <div className="flex items-center justify-end gap-1">
                  <PasswordInPortal nis={student.nis} studentName={student.full_name} />
                  <form action={deleteStudent}>
                    <input type="hidden" name="id" value={student.id} />
                    <DeleteFormButton
                      title="Remove from Track"
                      description={`Remove ${student.full_name} from HreFTrack? Their Track history is kept, and their login still works in the other href.institute apps.`}
                    />
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </RecordsTable>
        <Pager path={PATH} params={{ q }} page={page} total={count ?? 0} />
      </div>
    </div>
  )
}
