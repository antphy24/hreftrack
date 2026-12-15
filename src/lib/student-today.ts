import type { createClient } from '@/utils/supabase/server'
import { schoolDayStart, SCHOOL_TIME_ZONE } from '@/lib/today'

/**
 * "Today" on the student side: what the signed-in student still has to do since midnight school time (WITA).
 *
 * Plain server helpers (no "use client"), shared by the student layout (sidebar counts), the Today page and the
 * program pages. Every query is the student's own rows; row-level security limits them the same way.
 */

type Supabase = ReturnType<typeof createClient>

const DAY_MS = 24 * 60 * 60 * 1000

function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

/** "2026-12-15" for a moment, in school time. */
export function schoolDayKey(at: string | Date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: SCHOOL_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(at))
}

/** "15 Dec, 13:40" in school time. */
export function schoolDateTime(iso: string) {
  const date = new Intl.DateTimeFormat('en-GB', { timeZone: SCHOOL_TIME_ZONE, day: 'numeric', month: 'short' }).format(new Date(iso))
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: SCHOOL_TIME_ZONE, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso))
  return `${date}, ${time}`
}

/** The last seven school days, oldest first, with a short weekday label ("Tue") and the day of the month. */
export function lastSevenDays(now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const at = new Date(now.getTime() - (6 - i) * DAY_MS)
    return {
      key: schoolDayKey(at),
      weekday: new Intl.DateTimeFormat('en-GB', { timeZone: SCHOOL_TIME_ZONE, weekday: 'short' }).format(at),
      day: new Intl.DateTimeFormat('en-GB', { timeZone: SCHOOL_TIME_ZONE, day: 'numeric' }).format(at),
      today: i === 6,
    }
  })
}

/** Midnight school time six days ago: the start of the seven-day window. */
function weekStart(now = new Date()) {
  return schoolDayStart(new Date(now.getTime() - 6 * DAY_MS))
}

export async function currentStudentId(supabase: Supabase) {
  const { data: { user } } = await supabase.auth.getUser()
  return user?.id ?? null
}

/** Today's Action Plan: active Adab items grouped by category, and which of them the student ticked today. */
export async function actionPlanToday(supabase: Supabase, studentId: string) {
  const since = schoolDayStart()
  const [{ data: items }, { data: logs }] = await Promise.all([
    supabase.from('adab_items').select('id, description, adab_categories(name)').eq('is_active', true),
    supabase.from('adab_logs').select('item_id').eq('student_id', studentId).gte('created_at', since),
  ])
  const grouped: Record<string, { id: string; description: string }[]> = {}
  for (const item of items ?? []) {
    const category = one(item.adab_categories as { name: string } | { name: string }[] | null)?.name || 'Other'
    ;(grouped[category] ??= []).push({ id: item.id, description: item.description })
  }
  const activeIds = new Set((items ?? []).map((item) => item.id))
  const done = Array.from(new Set((logs ?? []).map((log) => log.item_id))).filter((id) => activeIds.has(id))
  return { grouped, doneIds: done, done: done.length, total: activeIds.size }
}

/** Today's English Hours: active statements and which ones the student logged today, plus peer reports sent today. */
export async function englishToday(supabase: Supabase, studentId: string) {
  const since = schoolDayStart()
  const [{ data: statements }, { data: logs }, { count: peerReports }] = await Promise.all([
    supabase.from('english_statements').select('id, statement').eq('is_active', true).order('created_at', { ascending: false }),
    supabase.from('english_self_logs').select('statement_id').eq('student_id', studentId).gte('created_at', since),
    supabase.from('english_peer_reports').select('id', { count: 'exact', head: true }).eq('reporter_id', studentId).gte('created_at', since),
  ])
  const loggedIds = Array.from(new Set((logs ?? []).map((log) => log.statement_id)))
  return { statements: statements ?? [], loggedIds, logged: loggedIds.length, peerReports: peerReports ?? 0 }
}

export type MabbeppaDuty = { id: string; area: string; cleaner: string; reported: boolean }

/** The Mabbeppa areas this student reports on, and whether each has a report from them since midnight. */
export async function mabbeppaDuties(supabase: Supabase, studentId: string) {
  const since = schoolDayStart()
  const [{ data: assignments }, { data: logs }] = await Promise.all([
    supabase.from('mabbeppa_assignments').select('id, area_id, student_id, area:mabbeppa_areas(name)').eq('reporter_id', studentId),
    supabase.from('mabbeppa_logs').select('area_id, student_id').eq('reported_by', studentId).gte('created_at', since),
  ])
  const names = await studentNames(supabase, (assignments ?? []).map((row) => row.student_id))
  const reported = new Set((logs ?? []).map((log) => `${log.area_id}:${log.student_id}`))
  const duties: MabbeppaDuty[] = (assignments ?? [])
    .map((row) => ({
      id: row.id,
      area: one(row.area as { name: string } | { name: string }[] | null)?.name ?? 'Unnamed area',
      cleaner: names.get(row.student_id) ?? '',
      reported: reported.has(`${row.area_id}:${row.student_id}`),
    }))
    .sort((a, b) => a.area.localeCompare(b.area) || a.cleaner.localeCompare(b.cleaner))
  return { duties, done: duties.filter((duty) => duty.reported).length, total: duties.length }
}

/** Names from track.student_names (names only): students cannot read other students' profiles. */
export async function studentNames(supabase: Supabase, ids: (string | null)[]) {
  const unique = Array.from(new Set(ids.filter((id): id is string => Boolean(id))))
  if (unique.length === 0) return new Map<string, string>()
  const { data } = await supabase.from('student_names').select('id, full_name').in('id', unique)
  return new Map((data ?? []).map((row) => [row.id as string, row.full_name as string]))
}

/** Which of the last seven school days had an Action Plan entry and an English practice entry. */
export async function lastSevenDaysActivity(supabase: Supabase, studentId: string) {
  const since = weekStart()
  const [{ data: adab }, { data: english }] = await Promise.all([
    supabase.from('adab_logs').select('created_at').eq('student_id', studentId).gte('created_at', since),
    supabase.from('english_self_logs').select('created_at').eq('student_id', studentId).gte('created_at', since),
  ])
  const count = (rows: { created_at: string }[] | null) => {
    const days = new Map<string, number>()
    for (const row of rows ?? []) {
      const key = schoolDayKey(row.created_at)
      days.set(key, (days.get(key) ?? 0) + 1)
    }
    return days
  }
  return { actionPlan: count(adab), english: count(english) }
}

/** The small numbers next to the student's sidebar links: Action Plan items and Mabbeppa reports left today. */
export async function getStudentNavCounts(supabase: Supabase) {
  const studentId = await currentStudentId(supabase)
  if (!studentId) return {}
  const [actionPlan, mabbeppa] = await Promise.all([actionPlanToday(supabase, studentId), mabbeppaDuties(supabase, studentId)])
  return { actionPlanLeft: actionPlan.total - actionPlan.done, mabbeppaLeft: mabbeppa.total - mabbeppa.done }
}
