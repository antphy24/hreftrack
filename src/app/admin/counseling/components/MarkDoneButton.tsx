'use client'

import { useFormStatus } from 'react-dom'
import { Check } from 'lucide-react'

/** The submit button of a "Mark follow-up done" form; shows that it is working while the server saves. */
export function MarkDoneButton({ label = 'Mark done' }: { label?: string }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 ease-out hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Check className="h-3.5 w-3.5" aria-hidden="true" />
      {pending ? 'Saving…' : label}
    </button>
  )
}
