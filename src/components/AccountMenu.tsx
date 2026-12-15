'use client'

import { useState } from 'react'
import { ChevronsUpDown, KeyRound, LogOut } from 'lucide-react'
import { Dropdown } from './Dropdown'

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '?') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

const badgeClass = 'flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground'

/**
 * The signed-in person, the same menu as in HreFCode and HreFAstro: their details, changing the password and
 * logging out. `badge` is the round badge of the phone top bar; `row` is the sidebar's foot (badge, name and role),
 * whose menu opens upwards; `rail` is the badge alone in the collapsed sidebar, whose menu opens to its right.
 */
export function AccountMenu({
  name,
  loginId,
  role,
  changePasswordHref,
  variant = 'badge',
}: {
  name: string
  loginId: string | null
  role: string
  /** The Portal's password page, set to send the person back here afterwards. */
  changePasswordHref: string
  variant?: 'badge' | 'row' | 'rail'
}) {
  const [pending, setPending] = useState(false)
  const row = variant === 'row'

  return (
    <Dropdown
      align={variant === 'badge' ? 'end' : 'start'}
      className={row ? 'w-full min-w-0' : undefined}
      triggerLabel={`Account: ${name}`}
      panelClassName={
        row ? 'top-auto bottom-full mt-0 mb-2' : variant === 'rail' ? 'top-auto bottom-0 left-full mt-0 ml-3' : undefined
      }
      triggerClassName={
        row
          ? 'flex w-full min-w-0 items-center gap-2.5 rounded-[10px] p-1.5 text-left transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
          : `${badgeClass} transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`
      }
      trigger={
        row ? (
          <>
            <span aria-hidden="true" className={badgeClass}>
              {initials(name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-foreground">{name}</span>
              <span className="block truncate text-xs text-muted-foreground">{role}</span>
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </>
        ) : (
          <span aria-hidden="true">{initials(name)}</span>
        )
      }
    >
      <div className="px-3 py-2">
        <div className="truncate text-sm font-semibold">{name}</div>
        {loginId ? <div className="truncate text-xs text-muted-foreground">{loginId}</div> : null}
        <div className="mt-1 text-xs text-muted-foreground">{role}</div>
      </div>
      <div className="my-1 border-t" />
      {/* Passwords are shared by every HreF app, so the Portal's page changes it everywhere. */}
      <a
        href={changePasswordHref}
        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <KeyRound className="size-4" aria-hidden="true" />
        Change password
      </a>
      {/* Posts to /auth/signout, which logs out this browser only and goes to the Portal's login. */}
      <form action="/auth/signout" method="post" onSubmit={() => setPending(true)}>
        <button
          type="submit"
          disabled={pending}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-60"
        >
          <LogOut className="size-4" aria-hidden="true" />
          {pending ? 'Logging out…' : 'Log out'}
        </button>
      </form>
    </Dropdown>
  )
}
