import type { createClient } from '@/utils/supabase/server'
import { one, rangeStart, SCHOOL_DATE, type RecordFilters } from '@/lib/records'

/** Counseling history query, shared by the history page. Plain server code: no "use client". */

type Supabase = ReturnType<typeof createClient>

export type HistoryFilters = RecordFilters & { student: string; open: boolean }

const ROMAN: Record<number, string> = { 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X', 11: 'XI', 12: 'XII' }

/** "XI Al Hafidz" from grade 11 and section "Al Hafidz". */
export function classLabel(grade: number | null | undefined, section: string | null | undefined) {
  if (!section) return ''
  return `${(grade && ROMAN[grade]) || grade || ''} ${section}`.trim()
}

/** A student id from the address: a UUID only, so it can't change the database filter. */
export function cleanId(value: string | string[] | undefined) {
  const id = Array.isArray(value) ? value[0] : value
  return id && /^[0-9a-f-]{36}$/i.test(id) ? id : ''
}

export function historyQuery(supabase: Supabase, filters: HistoryFilters) {
  const student = filters.q ? '!inner' : ''
  let query = supabase
    .from('counseling_logs')
    .select(
      `id, date, category, intervention_type, notes, requires_followup, student_id,
      student:counseling_students${student}(student_name, grade_level, class_section)`,
      { count: 'exact' }
    )
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
  const since = rangeStart(filters.range)
  // The session date is a calendar date, so compare with the school-time date the range starts on.
  if (since) query = query.gte('date', SCHOOL_DATE.format(new Date(since)))
  if (filters.student) query = query.eq('student_id', filters.student)
  if (filters.open) query = query.eq('requires_followup', true)
  if (filters.q) query = query.or(`student_name.ilike.*${filters.q}*`, { referencedTable: 'student' })
  return query
}

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
export function historyRow(row: any) {
  const student = one<{ student_name: string; grade_level: number | null; class_section: string | null }>(row.student)
  return {
    id: row.id as string,
    date: row.date as string,
    studentId: row.student_id as string,
    student: student?.student_name ?? 'Unknown',
    className: classLabel(student?.grade_level, student?.class_section),
    category: row.category as string,
    intervention: row.intervention_type as string,
    hasNotes: Boolean(row.notes),
    open: row.requires_followup === true,
  }
}
