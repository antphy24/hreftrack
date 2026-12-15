'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { night } from '@/lib/ui'
import { MabbeppaReportForm } from './MabbeppaReportForm'

export default function StudentMabbeppaPage() {
  const [data, setData] = useState<{ assignments: any[], indicators: any[], recentLogs: any[] } | null>(null)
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
        { data: assignments },
        { data: indicators }
      ] = await Promise.all([
        supabase.from('mabbeppa_assignments').select(`
          id, area_id, student_id,
          area:mabbeppa_areas(name)
        `).eq('reporter_id', user.id),
        supabase.from('mabbeppa_indicators').select('*').order('created_at', { ascending: false })
      ])

      const { data: recentLogs } = await supabase.from('mabbeppa_logs').select(`
        id, created_at, student_id,
        area:mabbeppa_areas(name),
        indicator:mabbeppa_indicators(label)
      `).eq('reported_by', user.id).order('created_at', { ascending: false }).limit(5)

      // Cleaner names come from track.student_names (names only): students cannot read other students' profiles.
      const cleanerIds = Array.from(new Set([...(assignments || []), ...(recentLogs || [])].map((r: any) => r.student_id).filter(Boolean)))
      const { data: names } = cleanerIds.length
        ? await supabase.from('student_names').select('id, full_name').in('id', cleanerIds)
        : { data: [] as { id: string; full_name: string }[] }
      const nameOf = new Map((names || []).map((n: any) => [n.id, n.full_name]))
      const withCleaner = (r: any) => ({ ...r, cleaner: { full_name: nameOf.get(r.student_id) ?? '' } })

      setData({
        assignments: (assignments || []).map(withCleaner),
        indicators: indicators || [],
        recentLogs: (recentLogs || []).map(withCleaner)
      })
      setLoading(false)
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 dark:border-brand-400 border-t-transparent"></div>
        <p className="text-sm text-muted-foreground">Loading reports…</p>
      </div>
    )
  }

  if (!data || data.assignments.length === 0) {
    return (
      <div className={`${night.card} mx-auto mt-6 max-w-3xl py-12 text-center`}>
        <h2 className={night.title}>No assignments yet</h2>
        <p className={night.lead}>You are not a reporter for any Mabbeppa area.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className={night.card}>
        <h2 className={night.title}>Submit a Mabbeppa report</h2>
        <p className={`${night.lead} mb-6`}>Choose the area and cleaner you report on.</p>
        
        <MabbeppaReportForm assignments={data.assignments} indicators={data.indicators} />
      </div>

      <div className={night.card}>
        <h3 className={`${night.title} mb-4`}>Your recent reports</h3>
        <div className="custom-scrollbar overflow-x-auto [&_th]:whitespace-nowrap">
          <table className="min-w-full divide-y divide-border">
            <thead>
              <tr>
                <th className={night.th}>Date</th>
                <th className={night.th}>Area</th>
                <th className={night.th}>Cleaner</th>
                <th className={night.th}>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.recentLogs.map(log => (
                <tr key={log.id}>
                  <td className="px-4 py-4 text-sm text-muted-foreground">{new Date(log.created_at).toLocaleString()}</td>
                  <td className="px-4 py-4 text-sm text-muted-foreground">{(log.area as any)?.name}</td>
                  <td className="px-4 py-4 text-sm text-muted-foreground">{log.cleaner?.full_name}</td>
                  <td className="px-4 py-4 text-sm font-medium text-foreground">{log.indicator?.label}</td>
                </tr>
              ))}
              {data.recentLogs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-muted-foreground">No recent reports.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
