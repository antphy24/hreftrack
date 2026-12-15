import { createClient } from '@/utils/supabase/server'
import { Pager, PageTabs, RecordsTable, RecordsToolbar, cell } from '@/components/Records'
import { hrefWith, PER_PAGE, pickTab, readFilters, schoolDateTime, type SearchParams } from '@/lib/records'
import { paper } from '@/lib/ui'
import { StatementsManager } from './StatementsManager'
import { peerReportRow, peerReportsQuery, selfLogRow, selfLogsQuery } from './records'

export const dynamic = 'force-dynamic'

const PATH = '/admin/english-hours'
const TABS = [
  { value: 'peer-reports', label: 'Peer reports' },
  { value: 'self-logs', label: 'Self logs' },
  { value: 'statements', label: 'Statements' },
] as const

async function PeerReports({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient()
  const filters = readFilters(searchParams)
  const from = (filters.page - 1) * PER_PAGE
  const { data, count } = await peerReportsQuery(supabase, filters).range(from, from + PER_PAGE - 1)
  const rows = (data ?? []).map(peerReportRow)
  const params = { range: filters.range, q: filters.q }
  return (
    <div className={paper.card}>
      <RecordsToolbar
        path={PATH}
        filters={filters}
        searchLabel="Search reported student"
        exportHref={hrefWith(`${PATH}/export`, { tab: 'peer-reports', ...params })}
      />
      <RecordsTable headers={['Date', 'Reported student', 'Reported by', 'Note']} empty="No peer reports match." rows={rows.length}>
        {rows.map((row) => (
          <tr key={row.id}>
            <td className={cell.time}>{schoolDateTime(row.created_at)}</td>
            <td className={cell.name}>{row.reported}</td>
            <td className={cell.muted}>{row.reporter}</td>
            <td className={cell.text}>{row.notes || 'No note'}</td>
          </tr>
        ))}
      </RecordsTable>
      <Pager path={PATH} params={params} page={filters.page} total={count ?? 0} />
    </div>
  )
}

async function SelfLogs({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient()
  const filters = readFilters(searchParams)
  const from = (filters.page - 1) * PER_PAGE
  const { data, count } = await selfLogsQuery(supabase, filters).range(from, from + PER_PAGE - 1)
  const rows = (data ?? []).map(selfLogRow)
  const params = { tab: 'self-logs', range: filters.range, q: filters.q }
  return (
    <div className={paper.card}>
      <RecordsToolbar
        path={PATH}
        tab="self-logs"
        filters={filters}
        searchLabel="Search student"
        exportHref={hrefWith(`${PATH}/export`, params)}
      />
      <RecordsTable headers={['Date', 'Student', 'NIS', 'Statement']} empty="No self logs match." rows={rows.length}>
        {rows.map((row) => (
          <tr key={row.id}>
            <td className={cell.time}>{schoolDateTime(row.created_at)}</td>
            <td className={cell.name}>{row.student}</td>
            <td className={cell.muted}>{row.nis}</td>
            <td className={cell.text}>{row.statement}</td>
          </tr>
        ))}
      </RecordsTable>
      <Pager path={PATH} params={params} page={filters.page} total={count ?? 0} />
    </div>
  )
}

async function Statements() {
  const supabase = createClient()
  const { data } = await supabase.from('english_statements').select('*').order('created_at', { ascending: false })
  return <StatementsManager statements={data ?? []} />
}

export default function EnglishHoursPage({ searchParams }: { searchParams: SearchParams }) {
  const tab = pickTab(searchParams, TABS.map((t) => t.value))
  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <PageTabs path={PATH} tabs={[...TABS]} active={tab} />
      {tab === 'peer-reports' && <PeerReports searchParams={searchParams} />}
      {tab === 'self-logs' && <SelfLogs searchParams={searchParams} />}
      {tab === 'statements' && <Statements />}
    </div>
  )
}
