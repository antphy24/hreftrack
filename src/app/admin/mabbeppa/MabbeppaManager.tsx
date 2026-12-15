/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use client'

import { useState, useRef, useEffect } from 'react'
import { parseCSV } from '@/utils/csv'
import { addArea, deleteArea, updateArea, addIndicator, deleteIndicator, updateIndicator, addAssignment, deleteAssignment, bulkAddMabbeppaAreas } from './actions'
import { Trash2, Upload, Search, X, Check, ChevronDown, Edit2 } from 'lucide-react'
import { Modal } from '@/components/Modal'
import { AlertModal } from '@/components/AlertModal'
import { DeleteFormButton } from '@/components/DeleteFormButton'
/** The Mabbeppa setup tabs (areas, indicators, assignments). The reports tab is rendered on the server by the page. */
export function MabbeppaManager({ tab, areas, indicators, assignments, students }: any) {
  const [editingArea, setEditingArea] = useState<string | null>(null)
  const [editingIndicator, setEditingIndicator] = useState<string | null>(null)
  
  // Bulk Import State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const [alertMessage, setAlertMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Assignments State
  const [selectedArea, setSelectedArea] = useState('')
  const [selectedCleaners, setSelectedCleaners] = useState<string[]>([])
  const [selectedReporter, setSelectedReporter] = useState('')

  const areaOptions = areas.map((a: any) => ({ value: a.id, label: a.name }))
  const studentOptions = students.map((s: any) => ({ value: s.id, label: `${s.full_name} (${s.nis})` }))

  const downloadTemplate = () => {
    const template = 'Area Name,Cleaner NIS,Reporter NIS\nLibrary,2024001;2024002,2024003\nMain Hall,2024004,2024005'
    const blob = new Blob([template], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'mabbeppa_areas_template.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setImportError(null)
    const text = await file.text()
    
    try {
      const lines = parseCSV(text)
      if (lines.length < 2) throw new Error('File is empty or missing headers')

      const parsedRows = lines.slice(1).map((parts, index) => {
        if (parts.length < 3) throw new Error(`Row ${index + 2} is missing required columns.`)
        
        const cleaners = parts[1].split(';').map(n => n.trim()).filter(n => n)
        return {
          areaName: parts[0],
          cleanerNis: cleaners,
          reporterNis: parts[2]
        }
      })

      if (parsedRows.length > 0) {
        await bulkAddMabbeppaAreas(parsedRows)
        setAlertMessage('Areas and assignments imported.')
        setIsImportModalOpen(false)
      } else {
        setImportError('No valid data found in CSV.')
      }
    } catch (err: any) {
      setImportError(err.message || 'Failed to parse CSV file.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const toggleCleaner = (id: string) => {
    setSelectedCleaners(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden relative">
      <div className="p-6">
        {tab === 'areas' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
              <form action={addArea} className="flex gap-4 w-full md:w-auto flex-1">
                <input type="text" name="name" placeholder="New area name" required className="min-w-0 flex-1 rounded-[10px] border border-border px-3 py-2 text-sm focus:border-ring dark:focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30" />
                <button type="submit" className="rounded-[10px] bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-700 whitespace-nowrap">Add area</button>
              </form>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsImportModalOpen(true)}
                  className="flex items-center whitespace-nowrap rounded-[10px] border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Import areas
                </button>
              </div>
            </div>
            
            <ul className="divide-y divide-border rounded-xl border border-border">
              {areas.map((a: any) => (
                <li key={a.id} className="flex justify-between items-center p-4 hover:bg-muted/50">
                  {editingArea === a.id ? (
                    <form action={(formData) => { updateArea(formData).then(() => setEditingArea(null)) }} className="flex w-full gap-2 items-center">
                      <input type="hidden" name="id" value={a.id} />
                      <input type="text" name="name" defaultValue={a.name} required className="flex-1 px-3 py-1.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-ring" autoFocus />
                      <button type="submit" className="p-1.5 bg-brand-600 text-white rounded-md hover:bg-brand-700"><Check className="w-4 h-4" /></button>
                      <button type="button" onClick={() => setEditingArea(null)} className="p-1.5 bg-muted text-foreground rounded-md hover:bg-foreground/10"><X className="w-4 h-4" /></button>
                    </form>
                  ) : (
                    <>
                      <span className="font-medium">{a.name}</span>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setEditingArea(a.id)} className="rounded-md p-2 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"><Edit2 className="w-4 h-4" /></button>
                        <form action={deleteArea}>
                          <input type="hidden" name="id" value={a.id} />
                          <DeleteFormButton title="Delete area" description={`Delete "${a.name}"? Its assignments and every report for it are deleted too.`} />
                        </form>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === 'indicators' && (
          <div className="space-y-6">
            <form action={addIndicator} className="flex gap-4">
              <input type="text" name="label" placeholder="New indicator label" required className="min-w-0 flex-1 rounded-[10px] border border-border px-3 py-2 text-sm focus:border-ring dark:focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30" />
              <button type="submit" className="rounded-[10px] bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-700">Add indicator</button>
            </form>
            <ul className="divide-y divide-border rounded-xl border border-border">
              {indicators.map((i: any) => (
                <li key={i.id} className="flex justify-between items-center p-4 hover:bg-muted/50">
                  {editingIndicator === i.id ? (
                    <form action={(formData) => { updateIndicator(formData).then(() => setEditingIndicator(null)) }} className="flex w-full gap-2 items-center">
                      <input type="hidden" name="id" value={i.id} />
                      <input type="text" name="label" defaultValue={i.label} required className="flex-1 px-3 py-1.5 border rounded-md focus:outline-none focus:ring-2 focus:ring-ring" autoFocus />
                      <button type="submit" className="p-1.5 bg-brand-600 text-white rounded-md hover:bg-brand-700"><Check className="w-4 h-4" /></button>
                      <button type="button" onClick={() => setEditingIndicator(null)} className="p-1.5 bg-muted text-foreground rounded-md hover:bg-foreground/10"><X className="w-4 h-4" /></button>
                    </form>
                  ) : (
                    <>
                      <span className="font-medium">{i.label}</span>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setEditingIndicator(i.id)} className="rounded-md p-2 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"><Edit2 className="w-4 h-4" /></button>
                        <form action={deleteIndicator}>
                          <input type="hidden" name="id" value={i.id} />
                          <DeleteFormButton title="Delete indicator" description={`Delete "${i.label}"? Every report that uses it is deleted too.`} />
                        </form>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === 'assignments' && (
          <div className="space-y-6">
            <form action={(formData) => {
              if (!selectedArea || selectedCleaners.length === 0 || !selectedReporter) {
                 setAlertMessage("Choose an area, at least one cleaner and a reporter.")
                 return
              }
              // Ensure all selected cleaners are included in formData
              selectedCleaners.forEach(id => formData.append('student_id', id))
              addAssignment(formData).then(() => {
                setSelectedArea('')
                setSelectedCleaners([])
                setSelectedReporter('')
              })
            }} className="flex flex-col gap-4 max-w-xl">
              <div className="space-y-1 w-full">
                <label className="text-xs font-medium text-muted-foreground">Area</label>
                <SearchableSelect 
                  name="area_id"
                  options={areaOptions} 
                  value={selectedArea} 
                  onChange={setSelectedArea} 
                  placeholder="Choose an area" 
                />
              </div>
              
              <div className="space-y-1 w-full">
                <label className="text-xs font-medium text-muted-foreground">Cleaners</label>
                <SearchableMultiSelect 
                  options={studentOptions} 
                  values={selectedCleaners} 
                  onChange={setSelectedCleaners} 
                  placeholder="Choose cleaners" 
                />
                {selectedCleaners.length === 0 && <p className="text-xs text-danger mt-1">Select at least one cleaner.</p>}
              </div>

              <div className="space-y-1 w-full">
                <label className="text-xs font-medium text-muted-foreground">Reporter</label>
                <SearchableSelect 
                  name="reporter_id"
                  options={studentOptions} 
                  value={selectedReporter} 
                  onChange={setSelectedReporter} 
                  placeholder="Choose a reporter" 
                />
              </div>
              <div className="pt-2 w-full">
                <button type="submit" disabled={selectedCleaners.length === 0 || !selectedArea || !selectedReporter} className="w-full rounded-[10px] bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-700 h-[42px] disabled:opacity-50">Assign</button>
              </div>
            </form>
            <div className="custom-scrollbar overflow-x-auto [&_th]:whitespace-nowrap rounded-xl border border-border">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Area</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Cleaner</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Reporter</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-card divide-y divide-border">
                  {assignments.map((a: any) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3 text-sm">{a.mabbeppa_areas?.name}</td>
                      <td className="px-4 py-3 text-sm">{a.cleaner?.full_name}</td>
                      <td className="px-4 py-3 text-sm">{a.reporter?.full_name}</td>
                      <td className="px-4 py-3 text-right">
                        <form action={deleteAssignment}>
                          <input type="hidden" name="id" value={a.id} />
                          <DeleteFormButton title="Remove cleaner" description="Remove this cleaner from the area? Their past reports stay." />
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      <Modal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} title="Import areas & assignments" maxWidth="max-w-lg">
        <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Upload a CSV file containing Mabbeppa Areas and their assigned students. The file must have exactly three columns: <strong>Area Name, Cleaner NIS, Reporter NIS</strong>.
                <br/><br/>
                <em>For more than one cleaner in an area, separate their NIS with a semicolon (;).</em>
              </p>
              
              <button onClick={downloadTemplate} className="text-sm font-medium text-foreground underline hover:text-foreground">
                Download Template CSV
              </button>

              {importError && (
                <div className="p-3 rounded-md bg-danger-soft text-danger-foreground text-sm font-medium">
                  {importError}
                </div>
              )}

              <div className="mt-4">
                <input type="file" accept=".csv" ref={fileInputRef} onChange={handleFileUpload} className="hidden" id="csv-upload-areas" disabled={isUploading} />
                <label htmlFor="csv-upload-areas" className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl transition-colors ${isUploading ? 'bg-muted/50 border-border cursor-wait' : 'border-input hover:bg-muted/50 hover:border-input cursor-pointer'}`}>
                  <div className="flex flex-col items-center justify-center pt-5 pb-6 text-muted-foreground">
                    <Upload className="w-8 h-8 mb-3 text-muted-foreground" />
                    <p className="mb-2 text-sm font-semibold">{isUploading ? 'Processing...' : 'Click to upload CSV'}</p>
                  </div>
                </label>
              </div>

              <div className="pt-4 flex justify-end">
                <button type="button" onClick={() => setIsImportModalOpen(false)} className="px-4 py-2 text-sm font-medium text-muted-foreground bg-muted hover:bg-foreground/10 rounded-md transition-colors">
                  Close
                </button>
              </div>
        </div>
      </Modal>

      <AlertModal 
        isOpen={!!alertMessage}
        onClose={() => setAlertMessage(null)}
        title="Mabbeppa"
        description={alertMessage}
      />
    </div>
  )
}

function SearchableSelect({ options, value, onChange, placeholder, name }: any) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredOptions = options.filter((o: any) => o.label.toLowerCase().includes(search.toLowerCase()))
  const selectedOption = options.find((o: any) => o.value === value)

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <input type="hidden" name={name} value={value} />
      <div 
        className="w-full px-4 py-2 border rounded-md bg-card flex justify-between items-center cursor-pointer min-h-[42px] hover:border-input transition-colors duration-150"
        onClick={() => { setIsOpen(!isOpen); if (!isOpen) setSearch('') }}
      >
        <span className={`text-sm ${selectedOption ? 'text-foreground' : 'text-muted-foreground'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className="w-4 h-4 text-muted-foreground" />
      </div>
      
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-md shadow-lg">
          <div className="p-2 border-b flex items-center bg-muted/50 rounded-t-lg">
            <Search className="w-4 h-4 text-muted-foreground mr-2" />
            <input 
              type="text" 
              className="w-full outline-none text-sm bg-transparent" 
              placeholder="Search" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>
          <div className="max-h-60 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-sm text-muted-foreground text-center">No matches</div>
            ) : (
              filteredOptions.map((o: any) => (
                <div 
                  key={o.value} 
                  className={`px-4 py-2 text-sm cursor-pointer hover:bg-muted/50 flex justify-between items-center ${value === o.value ? 'bg-muted text-foreground font-medium' : 'text-foreground'}`}
                  onClick={() => {
                    onChange(o.value)
                    setIsOpen(false)
                    setSearch('')
                  }}
                >
                  {o.label}
                  {value === o.value && <Check className="w-4 h-4 text-brand-600 dark:text-brand-400" />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function SearchableMultiSelect({ options, values, onChange, placeholder }: any) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredOptions = options.filter((o: any) => o.label.toLowerCase().includes(search.toLowerCase()))
  
  const toggleValue = (val: string) => {
    if (values.includes(val)) {
      onChange(values.filter((v: string) => v !== val))
    } else {
      onChange([...values, val])
    }
  }

  const removeValue = (e: any, val: string) => {
    e.stopPropagation()
    onChange(values.filter((v: string) => v !== val))
  }

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <div 
        className="w-full px-2 py-1.5 border rounded-md bg-card flex flex-wrap gap-1.5 items-center cursor-text min-h-[42px] hover:border-input transition-colors duration-150"
        onClick={() => { setIsOpen(true) }}
      >
        {values.length === 0 && search === '' && (
          <span className="text-sm text-muted-foreground px-2 absolute pointer-events-none">{placeholder}</span>
        )}
        {values.map((v: string) => {
          const opt = options.find((o: any) => o.value === v)
          if (!opt) return null
          return (
            <span key={v} className="bg-muted border border-border text-foreground text-xs px-2 py-1 rounded-md flex items-center font-medium">
              {opt.label}
              <button type="button" onClick={(e) => removeValue(e, v)} aria-label={`Remove ${opt.label}`} className="ml-1.5 rounded-[4px] transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </span>
          )
        })}
        <input 
          type="text" 
          className="flex-1 min-w-[60px] outline-none text-sm px-1 bg-transparent z-10 relative" 
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            if (!isOpen) setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer" onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen) }}>
           <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
      
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-md shadow-lg">
          <div className="max-h-60 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-sm text-muted-foreground text-center">No matches</div>
            ) : (
              filteredOptions.map((o: any) => (
                <label 
                  key={o.value} 
                  className={`px-4 py-2 text-sm cursor-pointer hover:bg-muted/50 flex items-center ${values.includes(o.value) ? 'bg-muted text-foreground font-medium' : 'text-foreground'}`}
                >
                  <input 
                    type="checkbox" 
                    className="mr-3 w-4 h-4 text-brand-600 dark:text-brand-400 rounded border-input focus:ring-ring cursor-pointer"
                    checked={values.includes(o.value)}
                    onChange={() => toggleValue(o.value)}
                  />
                  {o.label}
                </label>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
