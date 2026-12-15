'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { night } from '@/lib/ui'
import { ActionPlanForm } from './ActionPlanForm'

export default function StudentActionPlanPage() {
  const [data, setData] = useState<{ groupedItems: any, loggedItemIds: any[] } | null>(null)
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

      const { data: items } = await supabase
        .from('adab_items')
        .select('id, description, adab_categories(id, name)')
        .eq('is_active', true)

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const { data: todaysLogs } = await supabase
        .from('adab_logs')
        .select('item_id')
        .eq('student_id', user.id)
        .gte('created_at', today.toISOString())

      const loggedItemIds = todaysLogs?.map(log => log.item_id) || []

      const groupedItems = items?.reduce((acc: any, item: any) => {
        const catName = item.adab_categories?.name || 'Uncategorized'
        if (!acc[catName]) acc[catName] = []
        acc[catName].push({ id: item.id, description: item.description })
        return acc
      }, {}) || {}

      setData({ groupedItems, loggedItemIds })
      setLoading(false)
    }
    
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 dark:border-brand-400 border-t-transparent"></div>
        <p className="text-sm text-muted-foreground">Loading action plan…</p>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className={night.card}>
        <h2 className={night.title}>Daily action plan</h2>
        <p className={`${night.lead} mb-6`}>Check off the Adab items you practised today.</p>
        
        {Object.keys(data.groupedItems).length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No active Adab items available.
          </div>
        ) : (
          <ActionPlanForm groupedItems={data.groupedItems} loggedItemIds={data.loggedItemIds} />
        )}
      </div>
    </div>
  )
}
