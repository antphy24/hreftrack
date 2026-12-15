import type { NextRequest } from 'next/server'
import { adminClient, csvResponse, fetchAll, forbidden, readFilters, schoolDateTime } from '@/lib/records'
import { entriesQuery, entryRow } from '../records'

export const dynamic = 'force-dynamic'

/** CSV of the Action Plan entries that match the page's range and search. Admins only. */
export async function GET(request: NextRequest) {
  const supabase = await adminClient()
  if (!supabase) return forbidden()
  const filters = readFilters(Object.fromEntries(request.nextUrl.searchParams))
  const rows = await fetchAll((from, to) => entriesQuery(supabase, filters).range(from, to))
  return csvResponse(
    rows.map(entryRow).map((r) => ({ Date: schoolDateTime(r.created_at), Student: r.student, NIS: r.nis, Category: r.category, Item: r.item })),
    ['Date', 'Student', 'NIS', 'Category', 'Item'],
    'action-plan-entries.csv'
  )
}
