import Link from 'next/link'
import { ArrowRight, Check, Languages, ListChecks, Sparkles, type LucideIcon } from 'lucide-react'
import { createClient } from '@/utils/supabase/server'
import {
  actionPlanToday,
  currentStudentId,
  englishToday,
  lastSevenDays,
  lastSevenDaysActivity,
  mabbeppaDuties,
} from '@/lib/student-today'
import { paper } from '@/lib/ui'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

// The "Today" title, the date and the greeting come from the student layout (the same header as the other HreF apps).

function plural(count: number, one: string, many: string) {
  return count === 1 ? one : many
}

function ProgressBar({ label, done, total }: { label: string; done: number; total: number }) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0
  return (
    <div
      className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
    >
      <div className="h-full rounded-full bg-brand-600 dark:bg-brand-400" style={{ width: `${percent}%` }} />
    </div>
  )
}

function ProgramCard({
  href,
  icon: Icon,
  title,
  status,
  detail,
  done,
  progress,
}: {
  href: string
  icon: LucideIcon
  title: string
  status: string
  detail: string
  done: boolean
  progress?: { done: number; total: number }
}) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-xl border bg-card p-5 transition-colors duration-150 ease-out hover:border-input hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] border text-muted-foreground">
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
        <h2 className="min-w-0 flex-1 text-sm font-semibold text-foreground">{title}</h2>
        {done ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success-foreground">
            <Check className="size-3.5" aria-hidden="true" />
            Done
          </span>
        ) : null}
      </div>
      <p className="mt-4 text-2xl font-semibold tabular-nums tracking-tight text-foreground">{status}</p>
      {progress ? <ProgressBar label={title} done={progress.done} total={progress.total} /> : null}
      <p className="mt-3 flex-1 text-sm text-muted-foreground">{detail}</p>
      <span className="mt-4 flex items-center text-sm font-medium text-muted-foreground transition-colors duration-150 group-hover:text-foreground">
        Open <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
      </span>
    </Link>
  )
}

type Todo = { key: string; text: string; href: string; action: string }

export default async function StudentToday() {
  const supabase = createClient()
  const studentId = await currentStudentId(supabase)
  if (!studentId) return null

  const [actionPlan, english, mabbeppa, activity] = await Promise.all([
    actionPlanToday(supabase, studentId),
    englishToday(supabase, studentId),
    mabbeppaDuties(supabase, studentId),
    lastSevenDaysActivity(supabase, studentId),
  ])

  const actionLeft = actionPlan.total - actionPlan.done
  const mabbeppaLeft = mabbeppa.total - mabbeppa.done

  const todos: Todo[] = []
  if (english.statements.length > 0 && english.logged === 0) {
    todos.push({ key: 'english', text: 'Log the English statement you practised today', href: '/student/english-hours', action: 'Log practice' })
  }
  if (actionLeft > 0) {
    todos.push({
      key: 'action-plan',
      text: `Tick off the Action Plan items you practised (${actionLeft} left)`,
      href: '/student/action-plan',
      action: 'Open plan',
    })
  }
  for (const duty of mabbeppa.duties.filter((d) => !d.reported)) {
    todos.push({
      key: `mabbeppa-${duty.id}`,
      text: `Mabbeppa report for ${duty.area}${duty.cleaner ? ` (${duty.cleaner})` : ''}`,
      href: '/student/mabbeppa',
      action: 'Report',
    })
  }

  const days = lastSevenDays()
  let streak = 0
  for (let i = days.length - 1; i >= 0; i--) {
    if (activity.actionPlan.has(days[i].key)) streak++
    else if (!days[i].today) break
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <ProgramCard
          href="/student/english-hours"
          icon={Languages}
          title="English Hours"
          status={english.logged > 0 ? `${english.logged} logged` : 'Not logged yet'}
          detail={
            english.peerReports > 0
              ? `You sent ${english.peerReports} peer ${plural(english.peerReports, 'report', 'reports')} today.`
              : 'Log the statement you practised speaking today.'
          }
          done={english.logged > 0}
        />
        <ProgramCard
          href="/student/action-plan"
          icon={ListChecks}
          title="Action Plan"
          status={actionPlan.total > 0 ? `${actionPlan.done} of ${actionPlan.total}` : 'No items'}
          detail={
            actionPlan.total === 0
              ? 'There are no Adab items to tick yet.'
              : actionLeft === 0
                ? 'Every Adab item is ticked for today.'
                : `${actionLeft} ${plural(actionLeft, 'item', 'items')} left to tick today.`
          }
          done={actionPlan.total > 0 && actionLeft === 0}
          progress={actionPlan.total > 0 ? { done: actionPlan.done, total: actionPlan.total } : undefined}
        />
        <ProgramCard
          href="/student/mabbeppa"
          icon={Sparkles}
          title="Mabbeppa"
          status={mabbeppa.total > 0 ? `${mabbeppa.done} of ${mabbeppa.total}` : 'No areas'}
          detail={
            mabbeppa.total === 0
              ? 'You are not reporting on any cleaning area.'
              : mabbeppaLeft === 0
                ? 'Every area you check has a report today.'
                : `${mabbeppaLeft} ${plural(mabbeppaLeft, 'report', 'reports')} to send today.`
          }
          done={mabbeppa.total > 0 && mabbeppaLeft === 0}
          progress={mabbeppa.total > 0 ? { done: mabbeppa.done, total: mabbeppa.total } : undefined}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className={`${paper.card} p-6`} aria-labelledby="left-today">
          <h2 id="left-today" className="text-base font-semibold text-foreground">Left for today</h2>
          {todos.length === 0 ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Check className="size-4 text-success" aria-hidden="true" />
              All done for today. Nice work.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-border">
              {todos.map((todo) => (
                <li key={todo.key} className="flex items-center gap-4 py-3">
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-brand-600 dark:bg-brand-400" />
                  <p className="min-w-0 flex-1 text-sm text-foreground">{todo.text}</p>
                  <Link
                    href={todo.href}
                    className="inline-flex shrink-0 items-center rounded-[10px] border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {todo.action}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={`${paper.card} p-6`} aria-labelledby="last-seven">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="last-seven" className="text-base font-semibold text-foreground">Last 7 days</h2>
            {streak > 1 ? <span className="text-xs font-medium text-muted-foreground">{streak}-day streak</span> : null}
          </div>
          <table className="mt-4 w-full text-center text-xs">
            <caption className="sr-only">Days with an Action Plan entry and an English practice entry</caption>
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Program</span>
                </th>
                {days.map((day) => (
                  <th key={day.key} scope="col" className={cn('pb-2 font-medium', day.today ? 'text-foreground' : 'text-muted-foreground')}>
                    <span className="block">{day.weekday.slice(0, 2)}</span>
                    <span className="block tabular-nums">{day.day}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: 'Plan', full: 'Action Plan', days: activity.actionPlan },
                { label: 'English', full: 'English practice', days: activity.english },
              ].map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="py-1 pr-2 text-left font-medium text-muted-foreground">
                    <span aria-hidden="true">{row.label}</span>
                    <span className="sr-only">{row.full}</span>
                  </th>
                  {days.map((day) => {
                    const count = row.days.get(day.key) ?? 0
                    return (
                      <td key={day.key} className="py-1">
                        <span
                          title={`${row.full}, ${day.weekday} ${day.day}: ${count > 0 ? `${count} ${plural(count, 'entry', 'entries')}` : 'nothing'}`}
                          className={cn(
                            'mx-auto block size-6 rounded-md',
                            count > 0 ? 'bg-brand-600 dark:bg-brand-400' : 'bg-muted',
                            day.today && 'ring-1 ring-inset ring-foreground/25'
                          )}
                        >
                          <span className="sr-only">{count > 0 ? 'Done' : 'Nothing'}</span>
                        </span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted-foreground">Days count from midnight, school time (WITA).</p>
        </section>
      </div>
    </div>
  )
}
