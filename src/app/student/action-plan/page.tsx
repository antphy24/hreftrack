import { createClient } from '@/utils/supabase/server'
import { actionPlanToday, currentStudentId, lastSevenDays, lastSevenDaysActivity } from '@/lib/student-today'
import { night } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { ActionPlanForm } from './ActionPlanForm'

export const dynamic = 'force-dynamic'

export default async function StudentActionPlanPage() {
  const supabase = createClient()
  const studentId = await currentStudentId(supabase)
  if (!studentId) return null

  const [plan, activity] = await Promise.all([actionPlanToday(supabase, studentId), lastSevenDaysActivity(supabase, studentId)])
  const days = lastSevenDays().reverse()
  const percent = plan.total > 0 ? Math.round((plan.done / plan.total) * 100) : 0

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <section className={night.card} aria-labelledby="today-plan">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="today-plan" className="text-base font-semibold text-foreground">Today</h2>
          {plan.total > 0 ? (
            <span className="text-sm tabular-nums text-muted-foreground">
              {plan.done} of {plan.total} done
            </span>
          ) : null}
        </div>
        {plan.total > 0 ? (
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Action Plan today"
            aria-valuemin={0}
            aria-valuemax={plan.total}
            aria-valuenow={plan.done}
          >
            <div className="h-full rounded-full bg-brand-600 dark:bg-brand-400" style={{ width: `${percent}%` }} />
          </div>
        ) : null}

        <div className="mt-6">
          {plan.total === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">There are no Adab items to tick yet.</p>
          ) : (
            <ActionPlanForm groupedItems={plan.grouped} loggedItemIds={plan.doneIds} allDone={plan.done === plan.total} />
          )}
        </div>
      </section>

      <section className={`${night.card} self-start`} aria-labelledby="plan-week">
        <h2 id="plan-week" className="text-base font-semibold text-foreground">Last 7 days</h2>
        <ul className="mt-3 divide-y divide-border">
          {days.map((day) => {
            const count = activity.actionPlan.get(day.key) ?? 0
            return (
              <li key={day.key} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className={cn(day.today ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                  {day.today ? 'Today' : `${day.weekday} ${day.day}`}
                </span>
                <span className={cn('tabular-nums', count > 0 ? 'font-medium text-foreground' : 'text-muted-foreground')}>
                  {count > 0 ? `${count} ${count === 1 ? 'item' : 'items'}` : 'Nothing'}
                </span>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
