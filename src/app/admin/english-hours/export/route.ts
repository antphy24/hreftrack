import type { NextRequest } from 'next/server'
import { adminClient, csvResponse, fetchAll, forbidden, readFilters, schoolDateTime } from '@/lib/records'
import { peerReportRow, peerReportsQuery, selfLogRow, selfLogsQuery } from '../records'

export const dynamic = 'force-dynamic'

/** CSV of the English Hours records that match the page's tab, range and search. Admins only. */
export async function GET(request: NextRequest) {
  const supabase = await adminClient()
  if (!supabase) return forbidden()
  const searchParams = Object.fromEntries(request.nextUrl.searchParams)
  const filters = readFilters(searchParams)

  if (searchParams.tab === 'self-logs') {
    const rows = await fetchAll((from, to) => selfLogsQuery(supabase, filters).range(from, to))
    return csvResponse(
      rows.map(selfLogRow).map((r) => ({ Date: schoolDateTime(r.created_at), Student: r.student, NIS: r.nis, Statement: r.statement })),
      ['Date', 'Student', 'NIS', 'Statement'],
      'english-hours-self-logs.csv'
    )
  }

  const rows = await fetchAll((from, to) => peerReportsQuery(supabase, filters).range(from, to))
  return csvResponse(
    rows.map(peerReportRow).map((r) => ({
      Date: schoolDateTime(r.created_at),
      'Reported student': r.reported,
      'Reported NIS': r.reportedNis,
      'Reported by': r.reporter,
      'Reporter NIS': r.reporterNis,
      Note: r.notes,
    })),
    ['Date', 'Reported student', 'Reported NIS', 'Reported by', 'Reporter NIS', 'Note'],
    'english-hours-peer-reports.csv'
  )
}
