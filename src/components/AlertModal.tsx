'use client'

import React from 'react'
import { Modal } from './Modal'
import { Info } from 'lucide-react'

interface AlertModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description: string | React.ReactNode
  buttonText?: string
}

export function AlertModal({ 
  isOpen, 
  onClose, 
  title, 
  description, 
  buttonText = 'OK'
}: AlertModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Info className="h-5 w-5" aria-hidden="true" />
        </div>
        
        <div className="mb-6 text-sm text-muted-foreground break-words whitespace-normal w-full px-2 max-w-full overflow-x-hidden whitespace-pre-wrap">
          {description}
        </div>
        
        <div className="flex w-full">
          <button 
            type="button" 
            onClick={onClose}
            className="w-full rounded-[10px] bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {buttonText}
          </button>
        </div>
      </div>
    </Modal>
  )
}
