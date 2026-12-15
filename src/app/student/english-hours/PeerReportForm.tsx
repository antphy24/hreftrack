'use client'

import { useState, useRef, useEffect } from 'react'
import { submitPeerReport } from './actions'
import { Check, Search } from 'lucide-react'
import { night, note } from '@/lib/ui'

export function PeerReportForm({ students }: any) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  
  // Custom Searchable Select State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStudentId, setSelectedStudentId] = useState<string>('')
  
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredStudents = students.filter((s: any) => 
    s.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const selectedStudent = students.find((s: any) => s.id === selectedStudentId)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedStudentId) {
      setError('Please select a student to report.')
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(false)
    
    const form = e.currentTarget
    const formData = new FormData(form)
    
    try {
      const res = await submitPeerReport(formData)
      if (res?.error) {
        setError(res.error)
      } else {
        setSuccess(true)
        setSelectedStudentId('')
        setSearchTerm('')
        form.reset()
      }
    } catch (err: any) {
      setError(`An unexpected client error occurred: ${err.message || 'Unknown error'}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 flex flex-col h-full">
      {error && (
        <div role="alert" className={note.error}>
          {error}
        </div>
      )}
      
      {success && (
        <div role="status" className={note.success}>
          <Check className="mr-2 h-4 w-4" aria-hidden="true" />
          Peer report sent.
        </div>
      )}

      <div className="relative" ref={dropdownRef}>
        <label htmlFor="peer-search" className={night.label}>Peer</label>
        
        {/* Hidden input to ensure form submission includes the student ID */}
        <input type="hidden" name="reported_student_id" value={selectedStudentId} required />
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input 
            id="peer-search"
            type="text" 
            placeholder="Search by name" 
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setIsDropdownOpen(true)
              setSelectedStudentId('') // Clear selection if user starts typing again
            }}
            onFocus={() => setIsDropdownOpen(true)}
            className={`${night.input} pl-9`}
            required={!selectedStudentId}
          />
          {selectedStudentId && (
            <Check className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          )}
        </div>

        {isDropdownOpen && (
          <div className="absolute z-10 mt-2 w-full overflow-hidden rounded-xl border border-border bg-card shadow-lg">
            <ul className="max-h-60 overflow-y-auto py-2">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((s: any) => (
                  <li 
                    key={s.id} 
                    onClick={() => {
                      setSelectedStudentId(s.id)
                      setSearchTerm(s.full_name)
                      setIsDropdownOpen(false)
                    }}
                    className={`cursor-pointer px-3 py-2.5 text-sm transition-colors duration-150 ${selectedStudentId === s.id ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                  >
                    {s.full_name}
                  </li>
                ))
              ) : (
                <li className="px-4 py-4 text-center text-muted-foreground text-sm">
                  No students match “{searchTerm}”
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      <div className="flex-1">
        <label htmlFor="peer-notes" className={night.label}>Notes</label>
        <textarea 
          id="peer-notes"
          name="notes" 
          required 
          rows={4}
          className={`${night.input} h-32 resize-none`}
          placeholder="What happened?"
        ></textarea>
      </div>

      <button 
        type="submit" 
        disabled={isLoading || !selectedStudentId}
        className={`${night.button} mt-auto`}
      >
        {isLoading ? 'Sending…' : 'Send report'}
      </button>
    </form>
  )
}
