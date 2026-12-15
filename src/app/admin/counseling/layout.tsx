import { ReactNode } from 'react'
import { CounselingTabs } from './components/CounselingTabs'

export default function CounselingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <CounselingTabs />
      {children}
    </div>
  )
}
