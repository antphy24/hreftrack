import Link from 'next/link'
import { getCounselingAnalytics, markFollowUpDone } from '@/lib/actions/counseling'
import { calendarDate, hrefWith } from '@/lib/records'
import { paper } from '@/lib/ui'
import CategoryChart from './components/CategoryChart'
import { MarkDoneButton } from './components/MarkDoneButton'

export const dynamic = 'force-dynamic'

export default async function CounselingOverview() {
  const analytics = await getCounselingAnalytics()
  const open = analytics.followupStudents

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={`${paper.card} p-5`}>
          <p className="text-sm text-muted-foreground">Sessions logged</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{analytics.totalSessions}</p>
        </div>
        <div className={`${paper.card} p-5`}>
          <p className="text-sm text-muted-foreground">Open follow-ups</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{open.length}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className={`${paper.card} lg:col-span-3`} aria-labelledby="open-followups">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <h2 id="open-followups" className="text-sm font-semibold text-foreground">
              Open follow-ups
            </h2>
            {open.length > 0 && (
              <Link href={hrefWith('/admin/counseling/history', { open: '1', range: 'all' })} className="text-sm font-medium text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300">
                See all in History
              </Link>
            )}
          </div>
          {open.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">No follow-ups are open.</p>
          ) : (
            <ul className="custom-scrollbar max-h-[28rem] divide-y divide-border overflow-y-auto">
              {open.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.student_name}
                      {item.class_name && <span className="font-normal text-muted-foreground"> · {item.class_name}</span>}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {item.category} · {calendarDate(item.date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={hrefWith('/admin/counseling/history', { student: item.student_id, range: 'all' })}
                      className="rounded-[10px] px-3 py-1.5 text-xs font-medium text-foreground transition-colors duration-150 ease-out hover:bg-muted"
                    >
                      History
                    </Link>
                    <form action={markFollowUpDone}>
                      <input type="hidden" name="id" value={item.id} />
                      <MarkDoneButton />
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={`${paper.card} p-5 lg:col-span-2`} aria-labelledby="by-category">
          <h2 id="by-category" className="mb-2 text-sm font-semibold text-foreground">
            Sessions by category
          </h2>
          <CategoryChart data={analytics.categoryCounts} />
        </section>
      </div>
    </div>
  )
}
