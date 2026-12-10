'use client'

import { useState } from 'react'
import { Key } from 'lucide-react'
import { updateStudentPassword } from './actions'
import { ConfirmModal } from '@/components/ConfirmModal'
import { AlertModal } from '@/components/AlertModal'

export function ResetPasswordForm({ studentId, studentName }: { studentId: string, studentName: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [alertMessage, setAlertMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleConfirm = async () => {
    setIsLoading(true)
    setError(null)
    setSuccess(false)
    const formData = new FormData()
    formData.append('id', studentId)
    
    try {
      const res = await updateStudentPassword(formData)
      if (res?.error) {
        setError(res.error)
      } else if (res?.success) {
        setSuccess(true)
        setAlertMessage(`Password reset. The new password is ${res.password} for all HreF apps. Give it to the student on paper; they must change it at their next login.`)
        setIsOpen(false)
        setSuccess(false)
      }
    } catch (err) {
      setError('An unexpected error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <button 
        onClick={() => {
          setIsOpen(true)
          setSuccess(false)
          setError(null)
        }}
        title="Reset password"
        className="rounded-md p-2 text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-950"
      >
        <Key className="w-4 h-4" />
      </button>

      <ConfirmModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={handleConfirm}
        title="Reset password"
        description={
          <div className="space-y-4">
            <p>
              Are you sure you want to reset <span className="font-semibold text-slate-800 dark:text-white">{studentName}</span>'s password? They get a new random password, shown once. This is their HreF login, so it changes for all apps.
            </p>
            {error && (
              <div className="p-3 rounded-md bg-danger-soft text-danger-foreground text-sm font-medium">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 rounded-md bg-success-soft text-success-foreground text-sm font-medium">
                Password updated successfully!
              </div>
            )}
          </div>
        }
        confirmText="Reset password"
        isLoading={isLoading}
      />

      <AlertModal 
        isOpen={!!alertMessage}
        onClose={() => setAlertMessage(null)}
        title="Success"
        description={alertMessage}
      />
    </>
  )
}
