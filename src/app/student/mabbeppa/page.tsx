import { Check } from 'lucide-react'
import { createClient } from '@/utils/supabase/server'
import { currentStudentId, mabbeppaDuties, schoolDateTime, studentNames } from '@/lib/student-today'
import { night } from '@/lib/ui'
import { MabbeppaReportForm } from './MabbeppaReportForm'

export const dynamic = 'force-dynamic'

function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

export default async function StudentMabbeppaPage() {
  const supabase = createClient()
  const studentId = await currentStudentId(supabase)
  if (!studentId) return null

  const [today, { data: indicators }, { data: logs }] = await Promise.all([
    mabbeppaDuties(supabase, studentId),
    supabase.from('mabbeppa_indicators').select('id, label').order('created_at', { ascending: false }),
    supabase
      .from('mabbeppa_logs')
      .select('id, created_at, student_id, area:mabbeppa_areas(name), indicator:mabbeppa_indicators(label)')
      .eq('reported_by', studentId)
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  if (today.total === 0) {
    return (
      <div className={`${night.card} mx-auto max-w-3xl py-12 text-center`}>
        <h2 className="text-base font-semibold text-foreground">No areas yet</h2>
        <p className="mt-1 text-sm text-muted-foreground">You aren't reporting on any cleaning area. Your teacher assigns these.</p>
      </div>
    )
  }

  const names = await studentNames(supabase, (logs ?? []).map((row) => row.student_id))
  const left = today.duties.filter((duty) => !duty.reported)

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className={night.card} aria-labelledby="send-report">
          <h2 id="send-report" className="text-base font-semibold text-foreground">Send a report</h2>
          <p className="mb-6 mt-1 text-sm text-muted-foreground">Choose the area and cleaner, then the result.</p>
          <MabbeppaReportForm
            duties={today.duties}
            indicators={indicators ?? []}
            defaultDutyId={left[0]?.id ?? ''}
          />
        </section>

        <section className={`${night.card} self-start`} aria-labelledby="duties-today">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="duties-today" className="text-base font-semibold text-foreground">Today</h2>
            <span className="text-sm tabular-nums text-muted-foreground">
              {today.done} of {today.total}
            </span>
          </div>
          <ul className="mt-2 divide-y divide-border">
            {today.duties.map((duty) => (
              <li key={duty.id} className="flex items-center gap-3 py-2.5 text-sm">
                {duty.reported ? (
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-foreground">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                ) : (
                  <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-input" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-foreground">{duty.area}</span>
                  {duty.cleaner ? <span className="block truncate text-xs text-muted-foreground">{duty.cleaner}</span> : null}
                </span>
                <span className={duty.reported ? 'text-xs text-success' : 'text-xs text-muted-foreground'}>
                  {duty.reported ? 'Sent' : 'Not yet'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className={night.card} aria-labelledby="recent-reports">
        <h2 id="recent-reports" className="mb-2 text-base font-semibold text-foreground">Your recent reports</h2>
        {(logs ?? []).length === 0 ? (
          <p className="mt-1 text-sm text-muted-foreground">You haven't sent a report yet.</p>
        ) : (
          <div className="custom-scrollbar -mx-2 overflow-x-auto [&_th]:whitespace-nowrap">
            <table className="min-w-full text-sm">
              <thead>
                <tr>
                  <th className={night.th}>When</th>
                  <th className={night.th}>Area</th>
                  <th className={night.th}>Cleaner</th>
                  <th className={night.th}>Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(logs ?? []).map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums text-muted-foreground">{schoolDateTime(log.created_at)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-foreground">{one(log.area as { name: string } | { name: string }[] | null)?.name ?? ''}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{names.get(log.student_id) ?? ''}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-foreground">
                      {one(log.indicator as { label: string } | { label: string }[] | null)?.label ?? ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
