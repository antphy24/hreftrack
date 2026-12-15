'use client'

import React, { useState } from 'react'
import { LogOut } from 'lucide-react'
import { ConfirmModal } from './ConfirmModal'
import { portalLoginUrl } from '@/lib/portal'
import { rowButton } from '@/lib/nav'
import { RailTooltip } from './NavLink'

interface SignOutButtonProps {
  className?: string
  icon?: React.ReactNode
  label?: string
  /** Classes for the label. Pass "sr-only" for an icon-only button. */
  labelClassName?: string
}

export function SignOutButton({ 
  className = rowButton,
  icon = <LogOut aria-hidden="true" />,
  label = "Log out",
  labelClassName = "min-w-0 flex-1 truncate text-left group-data-[collapsed=true]/sidebar:sr-only",
}: SignOutButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  // Log out here (the login is shared by every HreF app), then go to the portal's login. The redirect is not
  // followed by fetch: it points at another site (the portal), which fetch may refuse to follow.
  const handleConfirm = async () => {
    setIsSigningOut(true)
    try {
      await fetch('/auth/signout', { method: 'POST', redirect: 'manual' })
    } catch {
      // The portal's login page also offers "Log in as someone else", which logs out there.
    }
    window.location.href = portalLoginUrl()
  }

  return (
    <>
      <button 
        type="button" 
        onClick={() => setIsOpen(true)} 
        className={className}
        title={labelClassName === 'sr-only' ? label : undefined}
      >
        {icon}
        <span className={labelClassName}>{label}</span>
        {labelClassName !== 'sr-only' && <RailTooltip text={label} />}
      </button>

      <ConfirmModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={handleConfirm}
        title="Log out?"
        description="This logs you out of every HreF app on this device."
        confirmText="Log out"
        isLoading={isSigningOut}
      />
    </>
  )
}
