import type { createClient } from '@/utils/supabase/server'
import { one, rangeStart, type RecordFilters } from '@/lib/records'

/** Mabbeppa report queries, shared by the page and the CSV export. The search matches the cleaner's name or NIS. */

type Supabase = ReturnType<typeof createClient>

export function reportsQuery(supabase: Supabase, filters: RecordFilters) {
  const cleaner = filters.q ? '!inner' : ''
  let query = supabase
    .from('mabbeppa_logs')
    .select(
      `id, created_at,
      mabbeppa_areas(name),
      cleaner:profiles!mabbeppa_logs_student_id_fkey${cleaner}(full_name, nis),
      reporter:profiles!mabbeppa_logs_reported_by_fkey(full_name),
      mabbeppa_indicators(label)`,
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
  const since = rangeStart(filters.range)
  if (since) query = query.gte('created_at', since)
  if (filters.q) query = query.or(`full_name.ilike.*${filters.q}*,nis.ilike.*${filters.q}*`, { referencedTable: 'cleaner' })
  return query
}

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
export function reportRow(row: any) {
  const cleaner = one<{ full_name: string; nis: string | null }>(row.cleaner)
  return {
    id: row.id as string,
    created_at: row.created_at as string,
    area: one<{ name: string }>(row.mabbeppa_areas)?.name ?? 'Unknown',
    cleaner: cleaner?.full_name ?? 'Unknown',
    nis: cleaner?.nis ?? '',
    indicator: one<{ label: string }>(row.mabbeppa_indicators)?.label ?? 'Unknown',
    reporter: one<{ full_name: string }>(row.reporter)?.full_name ?? 'Unknown',
  }
}
