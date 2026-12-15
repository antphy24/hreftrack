import type { createClient } from '@/utils/supabase/server'
import { one, rangeStart, type RecordFilters } from '@/lib/records'

/** Action Plan entry queries, shared by the page and the CSV export. The search matches the student's name or NIS. */

type Supabase = ReturnType<typeof createClient>

export function entriesQuery(supabase: Supabase, filters: RecordFilters) {
  const student = filters.q ? '!inner' : ''
  let query = supabase
    .from('adab_logs')
    .select(
      `id, created_at,
      student:profiles!adab_logs_student_id_fkey${student}(full_name, nis),
      item:adab_items(description, adab_categories(name))`,
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
  const since = rangeStart(filters.range)
  if (since) query = query.gte('created_at', since)
  if (filters.q) query = query.or(`full_name.ilike.*${filters.q}*,nis.ilike.*${filters.q}*`, { referencedTable: 'student' })
  return query
}

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
export function entryRow(row: any) {
  const student = one<{ full_name: string; nis: string | null }>(row.student)
  const item = one<{ description: string; adab_categories: unknown }>(row.item)
  return {
    id: row.id as string,
    created_at: row.created_at as string,
    student: student?.full_name ?? 'Unknown',
    nis: student?.nis ?? '',
    category: one<{ name: string }>(item?.adab_categories as { name: string } | null)?.name ?? 'Unknown',
    item: item?.description ?? 'Unknown',
  }
}
