import { createClient } from '@/utils/supabase/server'
import { currentStudentId, englishToday, schoolDateTime, studentNames } from '@/lib/student-today'
import { night } from '@/lib/ui'
import { EnglishHoursForm } from './EnglishHoursForm'
import { PeerReportForm } from './PeerReportForm'

export const dynamic = 'force-dynamic'

function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

export default async function StudentEnglishHoursPage() {
  const supabase = createClient()
  const studentId = await currentStudentId(supabase)
  if (!studentId) return null

  const [today, { data: peers }, { data: practice }, { data: sent }] = await Promise.all([
    englishToday(supabase, studentId),
    // Names only (track.student_names): other students' NIS is not readable by students.
    supabase.from('student_names').select('id, full_name').neq('id', studentId).order('full_name', { ascending: true }),
    supabase
      .from('english_self_logs')
      .select('id, created_at, statement:english_statements(statement)')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })
      .limit(8),
    // Only reports this student sent: reports about them stay with the teachers.
    supabase
      .from('english_peer_reports')
      .select('id, created_at, notes, reported_student_id')
      .eq('reporter_id', studentId)
      .order('created_at', { ascending: false })
      .limit(5),
  ])
  const names = await studentNames(supabase, (sent ?? []).map((row) => row.reported_student_id))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className={`${night.card} flex flex-col`} aria-labelledby="my-practice">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="my-practice" className="text-base font-semibold text-foreground">My practice today</h2>
            {today.logged > 0 ? <span className="text-sm text-success">{today.logged} logged</span> : null}
          </div>
          <p className="mb-6 mt-1 text-sm text-muted-foreground">Choose the statement you practised speaking.</p>
          <div className="flex-1">
            {today.statements.length > 0 ? (
              <EnglishHoursForm statements={today.statements} loggedStatementIds={today.loggedIds} />
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">There are no statements to practise yet.</p>
            )}
          </div>
        </section>

        <section className={`${night.card} flex flex-col`} aria-labelledby="peer-report">
          <h2 id="peer-report" className="text-base font-semibold text-foreground">Report a peer</h2>
          <p className="mb-6 mt-1 text-sm text-muted-foreground">For a peer who didn't speak English. Your teachers read these.</p>
          <div className="flex-1">
            {(peers ?? []).length > 0 ? (
              <PeerReportForm students={peers ?? []} />
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No other students found.</p>
            )}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className={night.card} aria-labelledby="recent-practice">
          <h2 id="recent-practice" className="text-base font-semibold text-foreground">Recent practice</h2>
          {(practice ?? []).length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Nothing logged yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-border">
              {(practice ?? []).map((row) => (
                <li key={row.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                  <span className="min-w-0 text-foreground">
                    {one(row.statement as { statement: string } | { statement: string }[] | null)?.statement ?? 'Statement removed'}
                  </span>
                  <span className="shrink-0 whitespace-nowrap tabular-nums text-muted-foreground">{schoolDateTime(row.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={night.card} aria-labelledby="reports-sent">
          <h2 id="reports-sent" className="text-base font-semibold text-foreground">Reports you sent</h2>
          {(sent ?? []).length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">You haven't sent any peer reports.</p>
          ) : (
            <ul className="mt-2 divide-y divide-border">
              {(sent ?? []).map((row) => (
                <li key={row.id} className="py-3 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="min-w-0 truncate font-medium text-foreground">{names.get(row.reported_student_id) ?? 'A student'}</span>
                    <span className="shrink-0 whitespace-nowrap tabular-nums text-muted-foreground">{schoolDateTime(row.created_at)}</span>
                  </div>
                  {row.notes ? <p className="mt-1 line-clamp-2 text-muted-foreground">{row.notes}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
