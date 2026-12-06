'use client'

import { useState, useRef, useEffect } from 'react'
import { login, studentLogin } from './actions'
import { Search, ChevronDown, Check } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { InstituteMark } from '@/components/FamilyBar'

export function LoginPageClient({ students = [] }: { students?: any[] }) {
  const [activeTab, setActiveTab] = useState<'student' | 'admin'>('student')
  
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleAdminSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    const formData = new FormData(e.currentTarget)
    
    try {
      const res = await login(formData)
      if (res?.error) {
        setError(res.error)
        setIsLoading(false)
      }
    } catch (err) {
      setError('An unexpected error occurred.')
      setIsLoading(false)
    }
  }

  const handleStudentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    setIsLoading(true)
    setError(null)
    const formData = new FormData(e.currentTarget)
    
    try {
      const res = await studentLogin(formData)
      if (res?.error) {
        setError(res.error)
        setIsLoading(false)
      }
    } catch (err) {
      setError('An unexpected error occurred.')
      setIsLoading(false)
    }
  }

  const tabClass = (on: boolean) =>
    `flex-1 rounded-lg py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${
      on ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
    }`

  // HreF family login (href-institute brand/family/README.md): lockup above a 16px-corner card on Paper,
  // one main button in the HreFTrack green, and the Institute line below the card.
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-slate-50 px-4 py-16 text-slate-950" style={{ colorScheme: 'light' }}>
      <Logo variant="light" className="text-2xl font-[650] tracking-[-0.02em]" iconClassName="mr-2.5 h-10 w-10" />

      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-semibold">Log in</h1>

        <div role="tablist" aria-label="Log in as" className="mt-4 flex rounded-[10px] bg-slate-100 p-1">
          <button type="button" role="tab" aria-selected={activeTab === 'student'} onClick={() => { setActiveTab('student'); setError(null) }} className={tabClass(activeTab === 'student')}>
            Student
          </button>
          <button type="button" role="tab" aria-selected={activeTab === 'admin'} onClick={() => { setActiveTab('admin'); setError(null) }} className={tabClass(activeTab === 'admin')}>
            Admin
          </button>
        </div>

        {activeTab === 'student' ? (
          <form onSubmit={handleStudentSubmit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <span className="block text-sm font-medium">Your name</span>
              <SearchableStudentSelect options={students} />
            </div>
            <label className="block space-y-1.5">
              <span className="block text-sm font-medium">Password</span>
              <input type="password" name="password" required autoComplete="current-password" className={inputClass} />
            </label>
            {error && <ErrorNote text={error} />}
            <SubmitButton isLoading={isLoading} />
          </form>
        ) : (
          <form onSubmit={handleAdminSubmit} className="mt-5 space-y-4">
            <label className="block space-y-1.5">
              <span className="block text-sm font-medium">NIK</span>
              <input type="text" name="email" required autoComplete="username" placeholder="2024 01 098" className={inputClass} />
            </label>
            <label className="block space-y-1.5">
              <span className="block text-sm font-medium">Password</span>
              <input type="password" name="password" required autoComplete="current-password" className={inputClass} />
            </label>
            {error && <ErrorNote text={error} />}
            <SubmitButton isLoading={isLoading} />
          </form>
        )}

        <p className="mt-4 text-center text-sm text-slate-600">Forgot your password? Ask your teacher.</p>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-slate-600">
        <InstituteMark className="h-3.5 w-3.5" />
        HreF Institute
      </p>
    </div>
  )
}

const inputClass =
  'block w-full rounded-[10px] border border-slate-200 bg-white px-3 py-2.5 text-base text-slate-950 placeholder-slate-500 transition-colors duration-150 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30 sm:text-sm'

function ErrorNote({ text }: { text: string }) {
  return (
    <p role="alert" className="rounded-[10px] bg-danger-soft px-3 py-2 text-sm text-danger-foreground">
      {text}
    </p>
  )
}

function SubmitButton({ isLoading }: { isLoading: boolean }) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="flex w-full items-center justify-center rounded-[10px] bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isLoading ? (
        <span className="flex items-center">
          <svg className="-ml-1 mr-2 h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
          Logging in…
        </span>
      ) : (
        'Log in'
      )}
    </button>
  )
}

function SearchableStudentSelect({ options }: { options: any[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredOptions = options.filter(o => 
    (o?.full_name || '').toLowerCase().includes(search.toLowerCase())
  )
  const selectedOption = options.find(o => o.id === selectedId)

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <input type="hidden" name="pid" value={selectedId} required />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between rounded-[10px] border border-slate-200 bg-white px-3 py-2.5 text-left transition-colors duration-150 hover:border-slate-300 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30"
        onClick={() => { setIsOpen(!isOpen); if (!isOpen) setSearch('') }}
      >
        <span className={`truncate text-base sm:text-sm ${selectedOption ? 'text-slate-950' : 'text-slate-500'}`}>
          {selectedOption ? (selectedOption.full_name || 'Unnamed Student') : 'Find your name'}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center border-b border-slate-200 px-3 py-2.5">
            <Search className="mr-2 h-4 w-4 text-slate-500" aria-hidden="true" />
            <input
              type="text"
              aria-label="Search names"
              className="w-full bg-transparent text-base text-slate-950 placeholder-slate-500 outline-none sm:text-sm"
              placeholder="Type to search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>
          <div role="listbox" className="custom-scrollbar max-h-60 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <div className="p-4 text-center text-sm text-slate-600">No students found</div>
            ) : (
              filteredOptions.map((o) => (
                <div
                  key={o.id}
                  role="option"
                  aria-selected={selectedId === o.id}
                  className={`flex cursor-pointer items-center justify-between px-3 py-2.5 text-sm transition-colors hover:bg-slate-100 ${selectedId === o.id ? 'font-medium text-slate-950' : 'text-slate-700'}`}
                  onClick={() => {
                    setSelectedId(o.id)
                    setIsOpen(false)
                    setSearch('')
                  }}
                >
                  <span>{o?.full_name || 'Unnamed Student'}</span>
                  {selectedId === o.id && <Check className="h-4 w-4 text-brand-600" aria-hidden="true" />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
