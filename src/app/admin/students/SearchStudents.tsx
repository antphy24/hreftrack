'use client'

import { Search } from 'lucide-react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'

export function SearchStudents() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  
  const initialQuery = searchParams.get('query') || ''
  const [text, setText] = useState(initialQuery)

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString())
      const currentQuery = searchParams.get('query') || ''
      
      if (text) {
        params.set('query', text)
        // Reset page to 1 if the query changed
        if (text !== currentQuery) {
          params.delete('page')
        }
      } else {
        params.delete('query')
      }
      
      const newQueryString = params.toString()
      const oldQueryString = searchParams.toString()
      
      // Push only if the URL params have changed to avoid unnecessary re-renders
      if (newQueryString !== oldQueryString) {
        router.replace(`${pathname}?${newQueryString}`)
      }
    }, 300)

    return () => clearTimeout(timeout)
  }, [text, pathname, router, searchParams])

  return (
    <div className="relative w-full max-w-md">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search className="h-4 w-4 text-slate-500" aria-hidden="true" />
      </div>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search by name or NIS"
        aria-label="Search students"
        className="block w-full pl-10 pr-4 py-2 border border-slate-200 rounded-md leading-5 bg-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600 sm:text-sm transition-colors duration-150"
      />
    </div>
  )
}
