import type { NextRequest } from 'next/server'
import { adminClient, csvResponse, fetchAll, forbidden, readFilters, schoolDateTime } from '@/lib/records'
import { reportRow, reportsQuery } from '../records'

export const dynamic = 'force-dynamic'

/** CSV of the Mabbeppa reports that match the page's range and search. Admins only. */
export async function GET(request: NextRequest) {
  const supabase = await adminClient()
  if (!supabase) return forbidden()
  const filters = readFilters(Object.fromEntries(request.nextUrl.searchParams))
  const rows = await fetchAll((from, to) => reportsQuery(supabase, filters).range(from, to))
  return csvResponse(
    rows.map(reportRow).map((r) => ({
      Date: schoolDateTime(r.created_at),
      Area: r.area,
      Cleaner: r.cleaner,
      'Cleaner NIS': r.nis,
      Indicator: r.indicator,
      'Reported by': r.reporter,
    })),
    ['Date', 'Area', 'Cleaner', 'Cleaner NIS', 'Indicator', 'Reported by'],
    'mabbeppa-reports.csv'
  )
}
