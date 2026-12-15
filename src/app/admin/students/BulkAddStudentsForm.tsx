'use client'

import { useState, useRef } from 'react'
import { Upload } from 'lucide-react'
import { bulkCreateStudents } from './actions'
import { Modal } from '@/components/Modal'
import { paper } from '@/lib/ui'
import { parseCSV } from '@/utils/csv'

export function BulkAddStudentsForm() {
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<{ successCount: number, errors: string[] } | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsLoading(true)
    setError(null)
    setResults(null)

    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string
        const lines = parseCSV(text)
        
        if (lines.length < 2) {
          throw new Error('CSV file is empty or missing data rows.')
        }

        const students = lines.slice(1).map((parts, index) => {
          if (parts.length < 2) {
            throw new Error(`Row ${index + 2} is missing required columns (Name, NIS).`)
          }
          return {
            fullName: parts[0],
            nis: parts[1]
          }
        })

        const res = await bulkCreateStudents(students)
        setResults(res)
      } catch (err: any) {
        setError(err.message || 'Failed to parse CSV file.')
      } finally {
        setIsLoading(false)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      }
    }
    reader.onerror = () => {
      setError('Failed to read file.')
      setIsLoading(false)
    }
    reader.readAsText(file)
  }

  const downloadTemplate = () => {
    const template = 'Full Name,NIS\nJohn Doe,12345\nJane Smith,67890'
    const blob = new Blob([template], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'students_template.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <button 
        onClick={() => {
          setIsOpen(true)
          setError(null)
          setResults(null)
        }}
        className={`${paper.secondary} gap-2`}
      >
        <Upload className="h-4 w-4" aria-hidden="true" />
        Import
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Bulk add students" maxWidth="max-w-lg">
        <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Upload a CSV file with a header row and two columns in this order: <strong>Full Name, NIS</strong>. Students are found on the school list by NIS; anyone not on it is added in the Portal first (href.institute → Manage people).
              </p>
              
              <button 
                onClick={downloadTemplate}
                className="text-sm font-medium text-foreground underline hover:text-foreground"
              >
                Download Template CSV
              </button>

              {error && (
                <div className="p-3 rounded-md bg-danger-soft text-danger-foreground text-sm font-medium">
                  {error}
                </div>
              )}

              {results && (
                <div className={`p-4 rounded-md border ${results.errors.length > 0 ? 'bg-warning-soft border-transparent' : 'bg-success-soft border-transparent'}`}>
                  <h4 className={`font-semibold ${results.errors.length > 0 ? 'text-warning-foreground' : 'text-success-foreground'}`}>
                    Import Complete
                  </h4>
                  <p className={`text-sm mt-1 ${results.errors.length > 0 ? 'text-warning-foreground' : 'text-success-foreground'}`}>
                    {results.successCount} student(s) can now use HreFTrack.
                  </p>

                  {results.errors.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-semibold text-warning-foreground mb-1">Errors ({results.errors.length}):</p>
                      <ul className="text-xs text-warning-foreground list-disc list-inside max-h-32 overflow-y-auto space-y-1">
                        {results.errors.map((err, i) => (
                          <li key={i}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-6">
                <input 
                  type="file" 
                  accept=".csv" 
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden" 
                  id="csv-upload"
                  disabled={isLoading}
                />
                <label 
                  htmlFor="csv-upload" 
                  className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-xl transition-colors duration-150 ${
                    isLoading 
                      ? 'bg-muted/50 border-input cursor-wait' 
                      : 'border-input dark:border-slate-700 hover:bg-muted/50 dark:hover:bg-slate-800/50 hover:border-input cursor-pointer'
                  }`}
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6 text-muted-foreground dark:text-slate-400">
                    <Upload className="w-10 h-10 mb-4 text-muted-foreground dark:text-slate-500" />
                    <p className="mb-2 text-sm font-semibold text-foreground dark:text-slate-300">
                      {isLoading ? 'Processing...' : 'Click to upload CSV'}
                    </p>
                  </div>
                </label>
              </div>

              <div className="pt-6 flex justify-end border-t border-border dark:border-slate-800/50 mt-6">
                <button 
                  type="button" 
                  onClick={() => setIsOpen(false)}
                  className="px-6 py-3 text-sm font-semibold text-muted-foreground bg-muted hover:bg-foreground/10 dark:text-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-md transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  Close
                </button>
              </div>
        </div>
      </Modal>
    </>
  )
}
