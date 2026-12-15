import { LogOut } from 'lucide-react'
import { SignOutButton } from '@/components/SignOutButton'

/**
 * Who is logged in, at the foot of a Night sidebar: an initial, the name and role, and a log out button.
 * When the sidebar is collapsed only the log out button stays.
 */
export function AccountRow({ name, role }: { name: string; role: string }) {
  const initial = name.trim().charAt(0).toUpperCase() || '?'
  return (
    <div className="flex items-center gap-3 px-2 py-1 group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:px-0">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-slate-200 group-data-[collapsed=true]/sidebar:hidden"
      >
        {initial}
      </span>
      <div className="min-w-0 flex-1 group-data-[collapsed=true]/sidebar:hidden">
        <p className="truncate text-sm font-medium text-white">{name}</p>
        <p className="text-xs text-slate-400">{role}</p>
      </div>
      <SignOutButton
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-slate-400 transition-colors duration-150 hover:bg-slate-800/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        icon={<LogOut className="h-5 w-5" aria-hidden="true" />}
        labelClassName="sr-only"
      />
    </div>
  )
}
