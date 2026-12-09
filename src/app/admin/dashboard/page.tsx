'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Users, ClipboardList, CheckSquare, MessageSquare } from 'lucide-react'

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="h-10 w-10 rounded-[10px] bg-slate-200"></div>
          <div className="space-y-2">
            <div className="w-24 h-4 bg-slate-200 rounded"></div>
            <div className="w-12 h-6 bg-slate-200 rounded"></div>
          </div>
        </div>
      ))}
    </div>
  )
}

function DashboardStats() {
  const [counts, setCounts] = useState({
    students: 0,
    mabbeppa: 0,
    adab: 0,
    english: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient()
      
      const [
        { count: studentCount },
        { count: mabbeppaCount },
        { count: adabCount },
        { count: englishCount }
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
        supabase.from('mabbeppa_logs').select('*', { count: 'exact', head: true }),
        supabase.from('adab_logs').select('*', { count: 'exact', head: true }),
        supabase.from('english_self_logs').select('*', { count: 'exact', head: true })
      ])

      setCounts({
        students: studentCount || 0,
        mabbeppa: mabbeppaCount || 0,
        adab: adabCount || 0,
        english: englishCount || 0
      })
      setLoading(false)
    }

    fetchData()
  }, [])

  if (loading) return <StatsSkeleton />

  const stats = [
    { label: 'Students', value: counts.students, icon: Users },
    { label: 'Mabbeppa reports', value: counts.mabbeppa, icon: ClipboardList },
    { label: 'Action Plan entries', value: counts.adab, icon: CheckSquare },
    { label: 'English Hours entries', value: counts.english, icon: MessageSquare },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-slate-200 text-slate-600">
            <stat.icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm text-slate-600">{stat.label}</p>
            <p className="text-2xl font-semibold text-slate-950">{stat.value}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function AdminDashboard() {
  return <DashboardStats />
}
