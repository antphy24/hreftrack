'use client'

import { useState, useEffect } from 'react'
import { ClipboardList, CheckSquare, MessageSquare, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'

function StudentDashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-14 w-72 rounded-[10px] bg-slate-800"></div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-44 rounded-xl border border-slate-800 bg-slate-900"></div>
        ))}
      </div>
    </div>
  )
}
function StudentDashboardData() {
  const [profile, setProfile] = useState<{ full_name: string, nis: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()

      if (session?.user?.id) {
        const { data } = await supabase.from('profiles').select('full_name, nis').eq('id', session.user.id).single()
        setProfile(data)
      }
      setLoading(false)
    }

    fetchData()
  }, [])

  if (loading) return <StudentDashboardSkeleton />

  const cards = [
    { title: 'Mabbeppa Report', desc: 'Submit your cleaning duty report.', icon: ClipboardList, href: '/student/mabbeppa' },
    { title: 'Action Plan', desc: 'Check off your daily Adab items.', icon: CheckSquare, href: '/student/action-plan' },
    { title: 'English Hours', desc: 'Log speaking practice or report a peer.', icon: MessageSquare, href: '/student/english-hours' },
  ]

  return (
    <>
      <div>
        <h2 className="text-2xl font-semibold text-white">Welcome, {profile?.full_name || 'Student'}</h2>
        <p className="mt-1 text-sm text-slate-400">
          {profile?.nis ? <>NIS {profile.nis} · </> : null}Submit your Action Plan every day.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group flex h-full flex-col rounded-xl border border-slate-800 bg-slate-900 p-5 transition-colors duration-150 ease-out hover:border-slate-700 hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          >
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-[10px] border border-slate-700 text-slate-300">
              <card.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-base font-semibold text-white">{card.title}</h3>
            <p className="mt-1 flex-1 text-sm text-slate-400">{card.desc}</p>
            <span className="mt-4 flex items-center text-sm font-medium text-slate-300 transition-colors duration-150 group-hover:text-white">
              Open <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </>
  )
}

export default function StudentDashboard() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <StudentDashboardData />
    </div>
  )
}
