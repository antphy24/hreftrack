'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/utils/supabase/admin'

export interface CounselingStudent {
  id: string;
  student_name: string;
  grade_level: number;
  class_section: string;
}

export interface StudentProfile {
  id: string;
  full_name: string;
  nis: string;
}

export interface CounselingLog {
  id: string;
  created_at: string;
  student_id: string;
  date: string;
  category: string;
  intervention_type: string;
  notes: string | null;
  requires_followup: boolean;
  created_by: string;
  counseling_students?: {
    student_name: string;
    grade_level: number;
    class_section: string;
  };
}

export async function getStudentProfiles() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, nis')
    .eq('role', 'student')
    .order('full_name')
    
  if (error) {
    console.error('Error fetching student profiles:', error)
    return []
  }
  return data as StudentProfile[]
}

export async function logCounselingSession(data: {
  student_id: string;
  student_name: string;
  grade_level: number;
  class_section: string;
  date: string;
  category: string;
  intervention_type: string;
  notes?: string;
  requires_followup: boolean;
}) {
  const supabase = createClient()
  const { data: userData, error: authError } = await supabase.auth.getUser()

  if (authError || !userData?.user) {
    throw new Error('Not authenticated')
  }

  // 1. Upsert into counseling_students
  const { error: studentError } = await supabase
    .from('counseling_students')
    .upsert({
      id: data.student_id,
      student_name: data.student_name,
      grade_level: data.grade_level,
      class_section: data.class_section
    })

  if (studentError) {
    console.error('Error upserting student:', studentError)
    throw new Error('Failed to save student details')
  }

  // 2. Insert into counseling_logs
  const { error: logError } = await supabase
    .from('counseling_logs')
    .insert({
      student_id: data.student_id,
      date: data.date,
      category: data.category,
      intervention_type: data.intervention_type,
      notes: data.notes,
      requires_followup: data.requires_followup,
      created_by: userData.user.id
    })

  if (logError) {
    console.error('Error inserting log:', logError)
    throw new Error('Failed to log session')
  }

  // The whole admin area, so the sidebar's follow-up count and the Today page update too.
  revalidatePath('/admin', 'layout')
}

/**
 * Marks a session's follow-up as done (requires_followup becomes false); the session itself stays in the history.
 * Admins only, checked with track.is_admin() (core.app_access). The update goes through the server-only service
 * client, so it doesn't depend on an update policy on counseling_logs.
 */
export async function markFollowUpDone(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  const { data: isAdmin } = await supabase.rpc('is_admin')
  if (isAdmin !== true) throw new Error('Forbidden: admin access required')

  const id = formData.get('id')?.toString().trim()
  if (!id) throw new Error('Session is required')

  const { error } = await createAdminClient()
    .from('counseling_logs')
    .update({ requires_followup: false })
    .eq('id', id)
    .eq('requires_followup', true)
  if (error) throw new Error(error.message)

  revalidatePath('/admin', 'layout')
}

export async function getCounselingAnalytics() {
  const supabase = createClient()
  
  const { data: logs, error } = await supabase
    .from('counseling_logs')
    .select(`
      id,
      date,
      category,
      intervention_type,
      requires_followup,
      student_id,
      counseling_students (
        student_name,
        grade_level,
        class_section
      )
    `)
    .order('date', { ascending: false })

  if (error || !logs) {
    console.error('Error fetching analytics:', error)
    return {
      totalSessions: 0,
      categoryCounts: [],
      interventionCounts: [],
      followupStudents: []
    }
  }

  const totalSessions = logs.length
  
  const categoryMap = new Map<string, number>()
  const interventionMap = new Map<string, number>()
  const followupStudents: { id: string; date: string; student_id: string; student_name: string; class_name: string; category: string }[] = []

  for (const log of logs) {
    categoryMap.set(log.category, (categoryMap.get(log.category) || 0) + 1)
    interventionMap.set(log.intervention_type, (interventionMap.get(log.intervention_type) || 0) + 1)
    
    if (log.requires_followup) {
      const student = (Array.isArray(log.counseling_students) ? log.counseling_students[0] : log.counseling_students) as
        | { student_name: string; grade_level: number | null; class_section: string | null }
        | null
      followupStudents.push({
        id: log.id as string,
        date: log.date as string,
        student_id: log.student_id as string,
        student_name: student?.student_name || 'Unknown',
        class_name: student?.class_section ? `${student.grade_level ?? ''} ${student.class_section}`.trim() : '',
        category: log.category as string
      })
    }
  }

  return {
    totalSessions,
    categoryCounts: Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value })),
    interventionCounts: Array.from(interventionMap.entries()).map(([name, value]) => ({ name, value })),
    followupStudents
  }
}
