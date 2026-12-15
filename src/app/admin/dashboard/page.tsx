import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { getAdminToday, schoolDateLabel } from '@/lib/today'
import { paper } from '@/lib/ui'

export const dynamic = 'force-dynamic'

type Need = { count: number; text: string; href: string; action: string; attention: boolean }

function NeedsYou({ needs }: { needs: Need[] }) {
  return (
    <section className={`${paper.card} p-6`} aria-labelledby="needs-you">
      <h2 id="needs-you" className="text-base font-semibold text-slate-950">Needs you</h2>
      {needs.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">Nothing needs you right now.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-200">
          {needs.map((need) => (
            <li key={need.href} className="flex items-center gap-4 py-3">
              <span
                className={`flex h-8 min-w-[2rem] shrink-0 items-center justify-center rounded-full px-2 text-sm font-semibold tabular-nums ${
                  need.attention ? 'bg-warning-soft text-warning-foreground' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {need.count}
              </span>
              <p className="min-w-0 flex-1 text-sm text-slate-700">{need.text}</p>
              <Link href={need.href} className="inline-flex shrink-0 items-center rounded-[10px] border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                {need.action}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Progress({ label, done, total }: { label: string; done: number; total: number }) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="tabular-nums text-slate-600">
          {done} of {total}
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
      >
        <div className="h-full rounded-full bg-brand-600" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

function plural(count: number, one: string, many: string) {
  return count === 1 ? one : many
}

export default async function AdminToday() {
  const supabase = createClient()
  const today = await getAdminToday(supabase)
  const { mabbeppa } = today

  const needs: Need[] = []
  if (mabbeppa.missing.length > 0) {
    const shown = mabbeppa.missing.slice(0, 3).join(', ')
    const more = mabbeppa.missing.length > 3 ? ` and ${mabbeppa.missing.length - 3} more` : ''
    needs.push({
      count: mabbeppa.missing.length,
      text: `${plural(mabbeppa.missing.length, 'Mabbeppa area has', 'Mabbeppa areas have')} no report today: ${shown}${more}`,
      href: '/admin/mabbeppa',
      action: 'See areas',
      attention: true,
    })
  }
  if (today.followups > 0) {
    needs.push({
      count: today.followups,
      text: `counseling ${plural(today.followups, 'session is', 'sessions are')} marked for a follow-up`,
      href: '/admin/dashboard/counseling',
      action: 'Open',
      attention: true,
    })
  }
  if (today.peerReports > 0) {
    needs.push({
      count: today.peerReports,
      text: `English Hours peer ${plural(today.peerReports, 'report', 'reports')} came in today`,
      href: '/admin/english-hours',
      action: 'Review',
      attention: false,
    })
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <p className="text-sm text-slate-600">{schoolDateLabel()}</p>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <NeedsYou needs={needs} />

        <section className={`${paper.card} p-6`} aria-labelledby="check-ins">
          <h2 id="check-ins" className="text-base font-semibold text-slate-950">Check-ins today</h2>
          <div className="mt-4 space-y-4">
            <Progress label="Action Plan" done={today.actionPlan} total={today.students} />
            <Progress label="English practice" done={today.englishPractice} total={today.students} />
            <Progress label="Mabbeppa areas" done={mabbeppa.reported} total={mabbeppa.areas} />
          </div>
          <p className="mt-4 text-xs text-slate-500">Since midnight, school time (WITA)</p>
        </section>
      </div>

      <section className={paper.card} aria-labelledby="peer-reports">
        <div className="flex items-center justify-between gap-4 px-6 pt-5">
          <h2 id="peer-reports" className="text-base font-semibold text-slate-950">Latest peer reports</h2>
          <Link href="/admin/english-hours" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            All peer reports
          </Link>
        </div>
        {today.latestReports.length === 0 ? (
          <p className="px-6 pb-6 pt-3 text-sm text-slate-600">No peer reports yet today.</p>
        ) : (
          <div className="custom-scrollbar mt-2 overflow-x-auto px-2 pb-2">
            <table className="min-w-full text-sm">
              <thead>
                <tr>
                  <th className={`${paper.th} whitespace-nowrap`}>Time</th>
                  <th className={`${paper.th} whitespace-nowrap`}>Reported student</th>
                  <th className={`${paper.th} whitespace-nowrap`}>Reported by</th>
                  <th className={`${paper.th} whitespace-nowrap`}>Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {today.latestReports.map((report) => (
                  <tr key={report.id}>
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-600">{report.time}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-950">{report.reported}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{report.reporter}</td>
                    <td className="max-w-md truncate px-4 py-3 text-slate-600">{report.notes || 'No note'}</td>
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
