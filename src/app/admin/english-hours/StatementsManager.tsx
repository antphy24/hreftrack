'use client'

import { useState } from 'react'
import { Edit2, Power, PowerOff } from 'lucide-react'
import { DeleteFormButton } from '@/components/DeleteFormButton'
import { paper } from '@/lib/ui'
import { addStatement, deleteStatement, toggleStatementActive, updateStatement } from './actions'

type Statement = { id: string; statement: string; is_active: boolean }

const iconButton =
  'rounded-[10px] p-2 text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600'

/** The English Hours statements students tick in their self log: add, edit, turn off or delete (with a check first). */
export function StatementsManager({ statements }: { statements: Statement[] }) {
  const [editing, setEditing] = useState<string | null>(null)

  return (
    <div className={paper.card}>
      <form action={addStatement} className="flex flex-wrap gap-2 border-b border-slate-200 p-4">
        <label htmlFor="new-statement" className="sr-only">
          New statement
        </label>
        <input id="new-statement" type="text" name="statement" placeholder="New statement" required className={`${paper.input} min-w-0 flex-1`} />
        <button type="submit" className={paper.button}>
          Add statement
        </button>
      </form>
      <div className="custom-scrollbar overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr>
              <th className={`${paper.th} whitespace-nowrap`}>Statement</th>
              <th className={`${paper.th} whitespace-nowrap`}>Status</th>
              <th className={`${paper.th} whitespace-nowrap text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {statements.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-10 text-center text-slate-600">
                  No statements yet.
                </td>
              </tr>
            )}
            {statements.map((s) =>
              editing === s.id ? (
                <tr key={s.id}>
                  <td colSpan={3} className="px-4 py-3">
                    <form
                      action={(formData) => {
                        updateStatement(formData).then(() => setEditing(null))
                      }}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <input type="hidden" name="id" value={s.id} />
                      <label htmlFor={`statement-${s.id}`} className="sr-only">
                        Statement
                      </label>
                      <input id={`statement-${s.id}`} type="text" name="statement" defaultValue={s.statement} required autoFocus className={`${paper.input} min-w-0 flex-1`} />
                      <button type="submit" className={paper.button}>
                        Save
                      </button>
                      <button type="button" onClick={() => setEditing(null)} className={paper.secondary}>
                        Cancel
                      </button>
                    </form>
                  </td>
                </tr>
              ) : (
                <tr key={s.id}>
                  <td className="px-4 py-3 text-slate-950">{s.statement}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        s.is_active ? 'bg-success-soft text-success-foreground' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {s.is_active ? 'On' : 'Off'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => setEditing(s.id)} className={iconButton} title="Edit" aria-label={`Edit "${s.statement}"`}>
                        <Edit2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatementActive(s.id, s.is_active)}
                        className={iconButton}
                        title={s.is_active ? 'Turn off' : 'Turn on'}
                        aria-label={`${s.is_active ? 'Turn off' : 'Turn on'} "${s.statement}"`}
                      >
                        {s.is_active ? <PowerOff className="h-4 w-4" aria-hidden="true" /> : <Power className="h-4 w-4" aria-hidden="true" />}
                      </button>
                      <form action={deleteStatement}>
                        <input type="hidden" name="id" value={s.id} />
                        <DeleteFormButton
                          title="Delete statement"
                          description={`Delete "${s.statement}"? Every self log that uses it is deleted too. To keep the logs, turn the statement off instead.`}
                        />
                      </form>
                    </div>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
