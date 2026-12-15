'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * A small disclosure menu: a trigger button and a panel below it. Closes on outside click, Escape
 * and when an item inside is clicked, so following a link never leaves it open.
 */
export function Dropdown({
  trigger,
  triggerClassName,
  triggerLabel,
  align = 'start',
  panelClassName,
  className,
  children,
}: {
  trigger: React.ReactNode
  triggerClassName?: string
  triggerLabel?: string
  align?: 'start' | 'end'
  panelClassName?: string
  /** Classes for the wrapper around the trigger and panel. */
  className?: string
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div
      ref={root}
      className={cn('relative', className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false)
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={triggerLabel}
        onClick={() => setOpen((o) => !o)}
        className={triggerClassName}
      >
        {trigger}
      </button>
      <div
        id={id}
        hidden={!open}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a,button')) setOpen(false)
        }}
        className={cn(
          'absolute top-full z-50 mt-2 min-w-64 rounded-lg bg-card p-1.5 text-foreground shadow-lg ring-1 ring-foreground/10',
          align === 'end' ? 'right-0' : 'left-0',
          panelClassName
        )}
      >
        {children}
      </div>
    </div>
  )
}
