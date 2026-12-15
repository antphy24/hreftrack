'use client'

import React, { useState } from 'react'
import { LogOut } from 'lucide-react'
import { ConfirmModal } from './ConfirmModal'
import { portalLoginUrl } from '@/lib/portal'

interface SignOutButtonProps {
  className?: string
  icon?: React.ReactNode
  label?: string
  /** Classes for the label. Pass "sr-only" for an icon-only button. */
  labelClassName?: string
}

export function SignOutButton({ 
  className = "flex items-center w-full px-4 py-3 group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:px-0 text-sm font-medium rounded-[10px] text-slate-300 hover:bg-slate-800/60 hover:text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400",
  icon = <LogOut className="w-5 h-5 mr-3 shrink-0 text-slate-400 group-data-[collapsed=true]/sidebar:mr-0" aria-hidden="true" />,
  label = "Log out",
  labelClassName = "group-data-[collapsed=true]/sidebar:sr-only",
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
      </button>

      <ConfirmModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={handleConfirm}
        title="Log out"
        description="You will need your password to log in again."
        confirmText="Log out"
        isLoading={isSigningOut}
      />
    </>
  )
}
