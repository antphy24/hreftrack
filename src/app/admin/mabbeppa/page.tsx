import { createClient } from '@/utils/supabase/server'
import { Pager, PageTabs, RecordsTable, RecordsToolbar, cell } from '@/components/Records'
import { hrefWith, PER_PAGE, pickTab, readFilters, schoolDateTime, type SearchParams } from '@/lib/records'
import { mabbeppaToday, schoolDayStart } from '@/lib/today'
import { note, paper } from '@/lib/ui'
import { MabbeppaManager } from './MabbeppaManager'
import { reportRow, reportsQuery } from './records'

export const dynamic = 'force-dynamic'

const PATH = '/admin/mabbeppa'
const TABS = [
  { value: 'reports', label: 'Reports' },
  { value: 'areas', label: 'Areas' },
  { value: 'indicators', label: 'Indicators' },
  { value: 'assignments', label: 'Assignments' },
] as const

async function Reports({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient()
  const filters = readFilters(searchParams)
  const from = (filters.page - 1) * PER_PAGE
  const [{ data, count }, today] = await Promise.all([
    reportsQuery(supabase, filters).range(from, from + PER_PAGE - 1),
    mabbeppaToday(supabase, schoolDayStart()),
  ])
  const rows = (data ?? []).map(reportRow)
  const params = { range: filters.range, q: filters.q }
  return (
    <>
      {today.missing.length > 0 && (
        <p className={note.warning}>
          No report yet today for {today.missing.length} of {today.areas} areas: {today.missing.join(', ')}
        </p>
      )}
      <div className={paper.card}>
        <RecordsToolbar
          path={PATH}
          filters={filters}
          searchLabel="Search cleaner"
          exportHref={hrefWith(`${PATH}/export`, params)}
        />
        <RecordsTable headers={['Date', 'Area', 'Cleaner', 'Indicator', 'Reported by']} empty="No reports match." rows={rows.length}>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className={cell.time}>{schoolDateTime(row.created_at)}</td>
              <td className={cell.muted}>{row.area}</td>
              <td className={cell.name}>{row.cleaner}</td>
              <td className={cell.text}>{row.indicator}</td>
              <td className={cell.muted}>{row.reporter}</td>
            </tr>
          ))}
        </RecordsTable>
        <Pager path={PATH} params={params} page={filters.page} total={count ?? 0} />
      </div>
    </>
  )
}

async function Setup({ tab }: { tab: 'areas' | 'indicators' | 'assignments' }) {
  const supabase = createClient()
  const [{ data: areas }, { data: indicators }, { data: assignments }, { data: students }] = await Promise.all([
    supabase.from('mabbeppa_areas').select('*').order('created_at', { ascending: false }),
    tab === 'indicators' ? supabase.from('mabbeppa_indicators').select('*').order('created_at', { ascending: false }) : Promise.resolve({ data: [] }),
    tab === 'assignments'
      ? supabase
          .from('mabbeppa_assignments')
          .select(`
            id, created_at, area_id, student_id, reporter_id,
            mabbeppa_areas(name),
            cleaner:profiles!mabbeppa_assignments_student_id_fkey(full_name),
            reporter:profiles!mabbeppa_assignments_reporter_id_fkey(full_name)
          `)
          .order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
    tab === 'assignments'
      ? supabase.from('profiles').select('id, full_name, nis').eq('role', 'student').order('full_name', { ascending: true })
      : Promise.resolve({ data: [] }),
  ])
  return (
    <MabbeppaManager
      tab={tab}
      areas={areas ?? []}
      indicators={indicators ?? []}
      assignments={assignments ?? []}
      students={students ?? []}
    />
  )
}

export default function MabbeppaPage({ searchParams }: { searchParams: SearchParams }) {
  const tab = pickTab(searchParams, TABS.map((t) => t.value))
  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <PageTabs path={PATH} tabs={[...TABS]} active={tab} />
      {tab === 'reports' ? <Reports searchParams={searchParams} /> : <Setup tab={tab} />}
    </div>
  )
}
