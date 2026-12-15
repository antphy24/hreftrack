import type { createClient } from '@/utils/supabase/server'

/**
 * "Today" on the admin side: what came in since midnight school time and what still waits.
 *
 * Plain server helpers (no "use client"), so both the admin layout (sidebar counts) and the Today page can call them.
 * The school runs on WITA (Asia/Makassar, UTC+8, no daylight saving), so "today" starts at 00:00 WITA, whatever
 * time zone the server runs in.
 */

type Supabase = ReturnType<typeof createClient>

const SCHOOL_OFFSET_MS = 8 * 60 * 60 * 1000
export const SCHOOL_TIME_ZONE = 'Asia/Makassar'

/** The start of today in school time (00:00 WITA), as an ISO string for Supabase filters. */
export function schoolDayStart(now = new Date()) {
  const local = new Date(now.getTime() + SCHOOL_OFFSET_MS)
  local.setUTCHours(0, 0, 0, 0)
  return new Date(local.getTime() - SCHOOL_OFFSET_MS).toISOString()
}

/** "Monday 14 December" in school time. */
export function schoolDateLabel(now = new Date()) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: SCHOOL_TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long' }).format(now)
}

/** "13:40" in school time. */
export function schoolTime(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: SCHOOL_TIME_ZONE, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso))
}

function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

/** Mabbeppa areas that have cleaners assigned, and which of them have no report since midnight. */
export async function mabbeppaToday(supabase: Supabase, since: string) {
  const [{ data: assignments }, { data: logs }] = await Promise.all([
    supabase.from('mabbeppa_assignments').select('area_id, mabbeppa_areas(name)'),
    supabase.from('mabbeppa_logs').select('area_id').gte('created_at', since),
  ])
  const areas = new Map<string, string>()
  for (const row of assignments ?? []) {
    const area = one(row.mabbeppa_areas as { name: string } | { name: string }[] | null)
    areas.set(row.area_id, area?.name ?? 'Unnamed area')
  }
  const reported = new Set((logs ?? []).map((log) => log.area_id))
  const missing = Array.from(areas.entries())
    .filter(([id]) => !reported.has(id))
    .map(([, name]) => name)
    .sort((a, b) => a.localeCompare(b))
  return { areas: areas.size, reported: areas.size - missing.length, missing }
}

/** Counseling sessions marked as needing a follow-up. */
async function followUps(supabase: Supabase) {
  const { count } = await supabase
    .from('counseling_logs')
    .select('id', { count: 'exact', head: true })
    .eq('requires_followup', true)
  return count ?? 0
}

async function peerReportsToday(supabase: Supabase, since: string) {
  const { count } = await supabase
    .from('english_peer_reports')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', since)
  return count ?? 0
}

async function studentCount(supabase: Supabase) {
  const { count } = await supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'student')
  return count ?? 0
}

/**
 * The small numbers next to the sidebar links: only what changes today or waits on someone. The number of students
 * is on the Students page, not in the sidebar.
 */
export async function getAdminNavCounts(supabase: Supabase) {
  const since = schoolDayStart()
  const [peerReports, mabbeppa, followups] = await Promise.all([
    peerReportsToday(supabase, since),
    mabbeppaToday(supabase, since),
    followUps(supabase),
  ])
  return { peerReports, mabbeppaMissing: mabbeppa.missing.length, followups }
}

/** Distinct students with at least one entry since midnight in a log table. */
async function studentsWithEntries(supabase: Supabase, table: 'adab_logs' | 'english_self_logs', since: string) {
  const { data } = await supabase.from(table).select('student_id').gte('created_at', since)
  return new Set((data ?? []).map((row) => row.student_id)).size
}

export type PeerReport = { id: string; time: string; reported: string; reporter: string; notes: string }

/** Everything the admin Today page shows. */
export async function getAdminToday(supabase: Supabase) {
  const since = schoolDayStart()
  const [students, actionPlan, englishPractice, mabbeppa, followups, peerReports, { data: latest }] = await Promise.all([
    studentCount(supabase),
    studentsWithEntries(supabase, 'adab_logs', since),
    studentsWithEntries(supabase, 'english_self_logs', since),
    mabbeppaToday(supabase, since),
    followUps(supabase),
    peerReportsToday(supabase, since),
    supabase
      .from('english_peer_reports')
      .select(`
        id, created_at, notes,
        reporter:profiles!english_peer_reports_reporter_id_fkey(full_name),
        reported_student:profiles!english_peer_reports_reported_student_id_fkey(full_name)
      `)
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  const latestReports: PeerReport[] = (latest ?? []).map((row) => ({
    id: row.id,
    time: schoolTime(row.created_at),
    reported: one(row.reported_student as { full_name: string } | { full_name: string }[] | null)?.full_name ?? 'Unknown',
    reporter: one(row.reporter as { full_name: string } | { full_name: string }[] | null)?.full_name ?? 'Unknown',
    notes: row.notes ?? '',
  }))

  return { students, actionPlan, englishPractice, mabbeppa, followups, peerReports, latestReports }
}
