'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { night } from '@/lib/ui'
import { EnglishHoursForm } from './EnglishHoursForm'
import { PeerReportForm } from './PeerReportForm'

export default function StudentEnglishHoursPage() {
  const [data, setData] = useState<{ statements: any[], students: any[], loggedStatementIds: any[] } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      const user = session?.user

      if (!user) {
        setLoading(false)
        return
      }

      const [
        { data: statements },
        { data: students }
      ] = await Promise.all([
        supabase.from('english_statements').select('id, statement').eq('is_active', true).order('created_at', { ascending: false }),
        // Names only (track.student_names): other students' NIS is not readable by students.
        supabase.from('student_names').select('id, full_name').neq('id', user.id).order('full_name', { ascending: true })
      ])

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const { data: todaysLogs } = await supabase
        .from('english_self_logs')
        .select('statement_id')
        .eq('student_id', user.id)
        .gte('created_at', today.toISOString())

      const loggedStatementIds = todaysLogs?.map(log => log.statement_id) || []

      setData({
        statements: statements || [],
        students: students || [],
        loggedStatementIds
      })
      setLoading(false)
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 dark:border-brand-400 border-t-transparent"></div>
        <p className="text-sm text-muted-foreground">Loading English Hours…</p>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-2">
      
      {/* Self Log Form */}
      <div className={`${night.card} flex flex-col`}>
        <h2 className={night.title}>My English practice</h2>
        <p className={`${night.lead} mb-6`}>Choose the statement you practised speaking today.</p>
        
        <div className="flex-1">
          {data.statements.length > 0 ? (
            <EnglishHoursForm statements={data.statements} loggedStatementIds={data.loggedStatementIds} />
          ) : (
            <p className="text-muted-foreground text-center py-8">No active statements available.</p>
          )}
        </div>
      </div>

      {/* Peer Report Form */}
      <div className={`${night.card} flex flex-col`}>
        <h2 className={night.title}>Peer report</h2>
        <p className={`${night.lead} mb-6`}>Report a peer who did not speak English, or add a note.</p>
        
        <div className="flex-1">
          {data.students.length > 0 ? (
            <PeerReportForm students={data.students} />
          ) : (
            <p className="text-muted-foreground text-center py-8">No other students found.</p>
          )}
        </div>
      </div>

    </div>
  )
}
