'use client'

import { useState } from 'react'
import { submitSelfLog } from './actions'
import { Check } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { night, note } from '@/lib/ui'

export function EnglishHoursForm({ statements, loggedStatementIds }: any) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(false)
    
    const form = e.currentTarget
    const formData = new FormData(form)
    
    try {
      const res = await submitSelfLog(formData)
      if (res?.error) {
        setError(res.error)
      } else {
        setSuccess(true)
        form.reset()
        router.refresh()
      }
    } catch (err: any) {
      setError(`An unexpected client error occurred: ${err.message || 'Unknown error'}`)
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
          Practice logged.
        </div>
      )}

      <div>
        <span className={night.label}>Statement</span>
        <div className="space-y-3">
          {statements.map((stmt: any) => {
            const isLogged = loggedStatementIds.includes(stmt.id)
            return (
              <label key={stmt.id} className={`flex cursor-pointer items-start p-4 ${night.choice}`}>
                <div className="flex items-center h-5">
                  <input 
                    type="radio" 
                    name="statement_id" 
                    value={stmt.id} 
                    required 
                    disabled={isLogged}
                    className="h-5 w-5 border-slate-600 bg-slate-900 text-brand-600 focus:ring-2 focus:ring-brand-400 disabled:opacity-60" 
                  />
                </div>
                <div className="ml-3 text-sm">
                  <span className={`font-medium ${isLogged ? 'text-slate-400' : 'text-slate-200'}`}>{stmt.statement}</span>
                  {isLogged && <p className="mt-1 text-xs font-medium text-success">Logged today</p>}
                </div>
              </label>
            )
          })}
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isLoading}
        className={`${night.button} mt-auto`}
      >
        {isLoading ? 'Logging…' : 'Log practice'}
      </button>
    </form>
  )
}
