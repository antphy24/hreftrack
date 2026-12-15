'use client'

import { useEffect, useRef, useState } from 'react'
import { MoreHorizontal, Trash2 } from 'lucide-react'
import { Modal } from '@/components/Modal'
import { deleteAllStudents } from './actions'

const PHRASE = 'remove all'

/**
 * A "More" menu holding Remove all students. Removing everyone is rare and wide, so it sits behind the menu and asks
 * the admin to type the phrase before the button works.
 */
export function StudentsMoreMenu({ total }: { total: number }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', escape)
    }
  }, [menuOpen])

  async function confirm() {
    setPending(true)
    setError(null)
    try {
      await deleteAllStudents()
      setDialogOpen(false)
      setTyped('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Nobody was removed.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label="More"
        title="More"
        className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-slate-200 bg-white text-slate-700 transition-colors duration-150 ease-out hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
      >
        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>
      {menuOpen && (
        <div role="menu" className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            role="menuitem"
            disabled={total === 0}
            onClick={() => {
              setMenuOpen(false)
              setDialogOpen(true)
            }}
            className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-sm font-medium text-danger transition-colors duration-150 ease-out hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Remove all students
          </button>
        </div>
      )}

      <Modal isOpen={dialogOpen} onClose={() => !pending && setDialogOpen(false)} title="Remove all students">
        <div className="space-y-4 text-sm text-slate-700">
          <p>
            This takes all {total} {total === 1 ? 'student' : 'students'} off HreFTrack. Their Track history is kept, and their logins still work in
            the other href.institute apps. You can add them back with Import.
          </p>
          <label className="block">
            <span className="mb-1.5 block font-medium">
              Type <span className="font-mono text-slate-950">{PHRASE}</span> to confirm
            </span>
            <input
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              className="w-full rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-sm text-slate-950 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/30"
            />
          </label>
          {error && <p className="rounded-[10px] bg-danger-soft px-3 py-2.5 font-medium text-danger-foreground">{error}</p>}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              disabled={pending}
              className="flex-1 rounded-[10px] border border-slate-200 px-4 py-2.5 font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={pending || typed.trim().toLowerCase() !== PHRASE}
              className="flex-1 rounded-[10px] bg-destructive px-4 py-2.5 font-semibold text-destructive-foreground transition-colors duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? 'Removing…' : 'Remove all'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
