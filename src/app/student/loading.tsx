import { Loader2 } from 'lucide-react'

export default function StudentLoading() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] space-y-4">
      <Loader2 className="h-8 w-8 animate-spin text-brand-600 dark:text-brand-400" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">Loading…</p>
    </div>
  )
}
