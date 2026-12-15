'use client'

import { useState } from 'react'
import { submitActionPlan } from './actions'
import { Check } from 'lucide-react'
import { night, note } from '@/lib/ui'

type Grouped = Record<string, { id: string; description: string }[]>

export function ActionPlanForm({ groupedItems, loggedItemIds, allDone }: { groupedItems: Grouped; loggedItemIds: string[]; allDone: boolean }) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(false)
    
    const formData = new FormData(e.currentTarget)
    
    try {
      const res = await submitActionPlan(formData)
      if (res?.error) {
        setError(res.error)
      } else {
        setSuccess(true)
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
          Saved. Ticked items show as done today.
        </div>
      )}

      <div className="space-y-6">
        {Object.keys(groupedItems).sort((a, b) => a.localeCompare(b)).map(category => (
          <div key={category} className="space-y-3">
            <h3 className="border-b border-border pb-2 text-sm font-semibold text-foreground">{category}</h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {groupedItems[category].map((item) => {
                const isLogged = loggedItemIds.includes(item.id)
                return (
                  <label key={item.id} className={`flex cursor-pointer items-start p-4 ${night.choice}`}>
                    <div className="flex items-center h-5">
                      <input 
                        type="checkbox" 
                        name="item_id" 
                        value={item.id} 
                        defaultChecked={isLogged}
                        disabled={isLogged}
                        className="h-5 w-5 rounded border-input bg-card text-brand-600 focus:ring-2 focus:ring-ring disabled:opacity-60" 
                      />
                    </div>
                    <div className="ml-3 text-sm">
                      <span className={`font-medium ${isLogged ? 'text-muted-foreground' : 'text-foreground'}`}>{item.description}</span>
                      {isLogged && <p className="mt-1 text-xs font-medium text-success">Done today</p>}
                    </div>
                  </label>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <button 
        type="submit" 
        disabled={isLoading || allDone}
        className={night.button}
      >
        {allDone ? 'All done for today' : isLoading ? 'Saving…' : 'Save ticked items'}
      </button>
    </form>
  )
}
