'use client'

import { useState } from 'react'
import { submitMabbeppaLog } from './actions'
import { Check } from 'lucide-react'
import { night, note } from '@/lib/ui'
import type { MabbeppaDuty } from '@/lib/student-today'

export function MabbeppaReportForm({
  duties,
  indicators,
  defaultDutyId,
}: {
  duties: MabbeppaDuty[]
  indicators: { id: string; label: string }[]
  defaultDutyId: string
}) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(false)
    
    // Keep the form: React clears e.currentTarget once the save is awaited.
    const form = e.currentTarget
    const formData = new FormData(form)
    
    try {
      const res = await submitMabbeppaLog(formData)
      if (res?.error) {
        setError(res.error)
      } else {
        setSuccess(true)
        form.reset()
      }
    } catch (err) {
      setError('An unexpected error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div role="alert" className={note.error}>
          {error}
        </div>
      )}
      
      {success && (
        <div role="status" className={note.success}>
          <Check className="mr-2 h-4 w-4" aria-hidden="true" />
          Report sent.
        </div>
      )}

      <div>
        <label htmlFor="assignment_id" className={night.label}>Area and cleaner</label>
        <select 
          id="assignment_id"
          name="assignment_id" 
          required 
          key={defaultDutyId}
          defaultValue={defaultDutyId}
          className={night.input}
        >
          <option value="">Choose…</option>
          {duties.map((duty) => (
            <option key={duty.id} value={duty.id}>
              {duty.area}{duty.cleaner ? ` · ${duty.cleaner}` : ''}{duty.reported ? ' (sent today)' : ''}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className={night.label}>Result</span>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {indicators.map((ind) => (
            <label key={ind.id} className="cursor-pointer">
              <input type="radio" name="indicator_id" value={ind.id} required className="peer sr-only" />
              <div className={`px-4 py-2.5 text-center text-sm font-medium text-muted-foreground ${night.choice} peer-checked:border-brand-600 dark:peer-checked:border-brand-400 peer-checked:bg-muted peer-checked:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring`}>
                {ind.label}
              </div>
            </label>
          ))}
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isLoading}
        className={night.button}
      >
        {isLoading ? 'Sending…' : 'Send report'}
      </button>
    </form>
  )
}
