'use client'

import React from 'react'
import { Modal } from './Modal'
import { AlertTriangle, Info } from 'lucide-react'

interface ConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string | React.ReactNode
  confirmText?: string
  cancelText?: string
  isDestructive?: boolean
  isLoading?: boolean
}

export function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  description, 
  confirmText = 'Confirm', 
  cancelText = 'Cancel', 
  isDestructive = false,
  isLoading = false
}: ConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="flex flex-col items-center text-center">
        <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-full ${
          isDestructive ? 'bg-danger-soft text-danger' : 'bg-muted text-muted-foreground'
        }`}>
          {isDestructive ? <AlertTriangle className="h-5 w-5" aria-hidden="true" /> : <Info className="h-5 w-5" aria-hidden="true" />}
        </div>
        
        <div className="mb-6 text-sm text-muted-foreground break-words whitespace-normal w-full px-2 max-w-full overflow-x-hidden">
          {description}
        </div>
        
        <div className="flex w-full gap-3">
          <button 
            type="button" 
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 rounded-[10px] border border-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button 
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 rounded-[10px] px-4 py-2.5 text-sm font-semibold transition-colors duration-150 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-card ${
              isDestructive 
                ? 'bg-destructive text-destructive-foreground hover:opacity-90 focus-visible:ring-danger' 
                : 'bg-brand-600 text-white hover:bg-brand-700 focus-visible:ring-ring'
            }`}
          >
            {isLoading ? 'Working…' : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  )
}
