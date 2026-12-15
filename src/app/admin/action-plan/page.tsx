import { createClient } from '@/utils/supabase/server'
import { Pager, PageTabs, RecordsTable, RecordsToolbar, cell } from '@/components/Records'
import { hrefWith, PER_PAGE, pickTab, readFilters, schoolDateTime, type SearchParams } from '@/lib/records'
import { paper } from '@/lib/ui'
import { ActionPlanManager } from './ActionPlanManager'
import { entriesQuery, entryRow } from './records'

export const dynamic = 'force-dynamic'

const PATH = '/admin/action-plan'
const TABS = [
  { value: 'entries', label: 'Entries' },
  { value: 'categories', label: 'Categories' },
  { value: 'items', label: 'Items' },
] as const

async function Entries({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient()
  const filters = readFilters(searchParams)
  const from = (filters.page - 1) * PER_PAGE
  const { data, count } = await entriesQuery(supabase, filters).range(from, from + PER_PAGE - 1)
  const rows = (data ?? []).map(entryRow)
  const params = { range: filters.range, q: filters.q }
  return (
    <div className={paper.card}>
      <RecordsToolbar path={PATH} filters={filters} searchLabel="Search student" exportHref={hrefWith(`${PATH}/export`, params)} />
      <RecordsTable headers={['Date', 'Student', 'NIS', 'Category', 'Item']} empty="No entries match." rows={rows.length}>
        {rows.map((row) => (
          <tr key={row.id}>
            <td className={cell.time}>{schoolDateTime(row.created_at)}</td>
            <td className={cell.name}>{row.student}</td>
            <td className={cell.muted}>{row.nis}</td>
            <td className={cell.muted}>{row.category}</td>
            <td className={cell.text}>{row.item}</td>
          </tr>
        ))}
      </RecordsTable>
      <Pager path={PATH} params={params} page={filters.page} total={count ?? 0} />
    </div>
  )
}

async function Setup({ tab }: { tab: 'categories' | 'items' }) {
  const supabase = createClient()
  const [{ data: categories }, { data: items }] = await Promise.all([
    supabase.from('adab_categories').select('*').order('created_at', { ascending: false }),
    tab === 'items'
      ? supabase.from('adab_items').select('*, adab_categories(name)').order('created_at', { ascending: false })
      : Promise.resolve({ data: [] }),
  ])
  return <ActionPlanManager tab={tab} categories={categories ?? []} items={items ?? []} />
}

export default function ActionPlanPage({ searchParams }: { searchParams: SearchParams }) {
  const tab = pickTab(searchParams, TABS.map((t) => t.value))
  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <PageTabs path={PATH} tabs={[...TABS]} active={tab} />
      {tab === 'entries' ? <Entries searchParams={searchParams} /> : <Setup tab={tab} />}
    </div>
  )
}
