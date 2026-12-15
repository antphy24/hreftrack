import type { createClient } from '@/utils/supabase/server'
import { one, rangeStart, type RecordFilters } from '@/lib/records'

/**
 * English Hours record queries, shared by the page (one page of rows) and the CSV export (every matching row).
 * The search matches the student's name or NIS: the reported student for peer reports, the student for self logs.
 */

type Supabase = ReturnType<typeof createClient>
type Person = { full_name: string; nis: string | null }

function nameFilter(q: string) {
  return `full_name.ilike.*${q}*,nis.ilike.*${q}*`
}

export function peerReportsQuery(supabase: Supabase, filters: RecordFilters) {
  const reported = filters.q ? '!inner' : ''
  let query = supabase
    .from('english_peer_reports')
    .select(
      `id, created_at, notes,
      reporter:profiles!english_peer_reports_reporter_id_fkey(full_name, nis),
      reported_student:profiles!english_peer_reports_reported_student_id_fkey${reported}(full_name, nis)`,
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
  const since = rangeStart(filters.range)
  if (since) query = query.gte('created_at', since)
  if (filters.q) query = query.or(nameFilter(filters.q), { referencedTable: 'reported_student' })
  return query
}

export function selfLogsQuery(supabase: Supabase, filters: RecordFilters) {
  const student = filters.q ? '!inner' : ''
  let query = supabase
    .from('english_self_logs')
    .select(
      `id, created_at,
      student:profiles!english_self_logs_student_id_fkey${student}(full_name, nis),
      statement:english_statements(statement)`,
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
  const since = rangeStart(filters.range)
  if (since) query = query.gte('created_at', since)
  if (filters.q) query = query.or(nameFilter(filters.q), { referencedTable: 'student' })
  return query
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function peerReportRow(row: any) {
  const reporter = one<Person>(row.reporter)
  const reported = one<Person>(row.reported_student)
  return {
    id: row.id as string,
    created_at: row.created_at as string,
    notes: (row.notes as string | null) ?? '',
    reporter: reporter?.full_name ?? 'Unknown',
    reporterNis: reporter?.nis ?? '',
    reported: reported?.full_name ?? 'Unknown',
    reportedNis: reported?.nis ?? '',
  }
}

export function selfLogRow(row: any) {
  const student = one<Person>(row.student)
  return {
    id: row.id as string,
    created_at: row.created_at as string,
    student: student?.full_name ?? 'Unknown',
    nis: student?.nis ?? '',
    statement: one<{ statement: string }>(row.statement)?.statement ?? 'Unknown',
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */
