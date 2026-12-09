'use client'

import { useState } from 'react'
import { night, note } from '@/lib/ui'
import { changePassword } from './actions'
import { isRedirectError } from 'next/dist/client/components/redirect'

export default function ChangePasswordPage() {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    const formData = new FormData(e.currentTarget)
    
    try {
      const res = await changePassword(formData)
      if (res?.error) {
        setError(res.error)
        setIsLoading(false)
      }
    } catch (err) {
      if (isRedirectError(err)) {
        throw err
      }
      setError('An unexpected error occurred.')
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto mt-6 max-w-md">
      <div className={night.card}>
        <h2 className={night.title}>Change password</h2>
        <p className={`${night.lead} mb-6`}>Choose a new password of at least 8 characters.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-password" className={night.label}>New password</label>
            <input id="new-password" type="password" name="password" required minLength={8} autoComplete="new-password" className={night.input} />
          </div>

          <div>
            <label htmlFor="confirm-password" className={night.label}>Confirm new password</label>
            <input id="confirm-password" type="password" name="confirmPassword" required minLength={8} autoComplete="new-password" className={night.input} />
          </div>

          {error && (
            <div role="alert" className={note.error}>
              {error}
            </div>
          )}

          <button type="submit" disabled={isLoading} className={night.button}>
            {isLoading ? 'Saving…' : 'Save password'}
          </button>
        </form>
      </div>
    </div>
  )
}
