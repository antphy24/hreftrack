'use client'

import React, { useState } from 'react'
import { LogOut } from 'lucide-react'
import { ConfirmModal } from './ConfirmModal'

interface SignOutButtonProps {
  className?: string
  icon?: React.ReactNode
  label?: string
}

export function SignOutButton({ 
  className = "flex items-center w-full px-4 py-3 text-sm font-medium rounded-[10px] text-slate-300 hover:bg-slate-800/60 hover:text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400",
  icon = <LogOut className="w-5 h-5 mr-3 text-slate-400" aria-hidden="true" />,
  label = "Log out"
}: SignOutButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  // SECURITY FIX: Use a proper form submission instead of fragile DOM manipulation.
  // The previous approach used document.getElementById with a hidden button and setTimeout,
  // which was brittle and could fail with duplicate IDs.
  const handleConfirm = async () => {
    setIsSigningOut(true)
    try {
      const response = await fetch('/auth/signout', { method: 'POST' })
      if (response.redirected) {
        window.location.href = response.url
      } else {
        window.location.href = '/login'
      }
    } catch {
      // If fetch fails, force navigate to signout
      window.location.href = '/auth/signout'
    }
  }

  return (
    <>
      <button 
        type="button" 
        onClick={() => setIsOpen(true)} 
        className={className}
      >
        {icon}
        {label}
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
