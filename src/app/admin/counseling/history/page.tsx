import Link from 'next/link'
import { X } from 'lucide-react'
import { createClient } from '@/utils/supabase/server'
import { markFollowUpDone } from '@/lib/actions/counseling'
import { Pager, RecordsTable, RecordsToolbar, cell } from '@/components/Records'
import { calendarDate, hrefWith, PER_PAGE, readFilters, type SearchParams } from '@/lib/records'
import { paper } from '@/lib/ui'
import { MarkDoneButton } from '../components/MarkDoneButton'
import { cleanId, historyQuery, historyRow, type HistoryFilters } from '../records'

export const dynamic = 'force-dynamic'

const PATH = '/admin/counseling/history'

export default async function CounselingHistory({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient()
  const filters: HistoryFilters = {
    ...readFilters(searchParams, 'all'),
    student: cleanId(searchParams.student),
    open: searchParams.open === '1',
  }
  const from = (filters.page - 1) * PER_PAGE
  const [{ data, count }, { data: chosen }] = await Promise.all([
    historyQuery(supabase, filters).range(from, from + PER_PAGE - 1),
    filters.student
      ? supabase.from('counseling_students').select('student_name').eq('id', filters.student).maybeSingle()
      : Promise.resolve({ data: null }),
  ])
  const rows = (data ?? []).map(historyRow)
  const params = { range: filters.range, q: filters.q, student: filters.student, open: filters.open ? '1' : undefined }

  return (
    <div className={paper.card}>
      <RecordsToolbar path={PATH} filters={filters} searchLabel="Search student" hidden={{ student: filters.student }}>
        <label className="flex items-center gap-2 px-1 text-sm text-foreground">
          <input
            type="checkbox"
            name="open"
            value="1"
            defaultChecked={filters.open}
            className="h-4 w-4 rounded border-input text-brand-600 dark:text-brand-400 focus:ring-ring"
          />
          Open follow-ups only
        </label>
      </RecordsToolbar>
      {filters.student && (
        <div className="flex items-center gap-2 border-b border-border px-4 py-2.5 text-sm text-foreground">
          <span>
            Showing <span className="font-medium text-foreground">{chosen?.student_name ?? 'one student'}</span>
          </span>
          <Link
            href={hrefWith(PATH, { ...params, student: undefined })}
            className="inline-flex items-center gap-1 rounded-[10px] px-2 py-1 text-xs font-medium text-muted-foreground transition-colors duration-150 ease-out hover:bg-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Show everyone
          </Link>
        </div>
      )}
      <RecordsTable headers={['Date', 'Student', 'Class', 'Category', 'Intervention', 'Follow-up', 'Notes']} empty="No sessions match." rows={rows.length}>
        {rows.map((row) => (
          <tr key={row.id}>
            <td className={cell.time}>{calendarDate(row.date)}</td>
            <td className={cell.name}>
              <Link href={hrefWith(PATH, { range: 'all', student: row.studentId })} className="hover:text-brand-700 dark:hover:text-brand-300 hover:underline">
                {row.student}
              </Link>
            </td>
            <td className={cell.muted}>{row.className}</td>
            <td className={cell.muted}>{row.category}</td>
            <td className={cell.text}>{row.intervention}</td>
            <td className="whitespace-nowrap px-4 py-2">
              {row.open ? (
                <form action={markFollowUpDone} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={row.id} />
                  <span className="rounded-full bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning-foreground">Open</span>
                  <MarkDoneButton />
                </form>
              ) : (
                <span className="text-muted-foreground">None</span>
              )}
            </td>
            {/* Notes stay hidden on screen, as before, for the student's privacy. */}
            <td className={cell.muted}>{row.hasNotes ? <span className="italic text-muted-foreground">Hidden</span> : <span className="text-muted-foreground">None</span>}</td>
          </tr>
        ))}
      </RecordsTable>
      <Pager path={PATH} params={params} page={filters.page} total={count ?? 0} />
    </div>
  )
}
