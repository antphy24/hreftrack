import { ReactNode } from 'react'
import { CounselingTabs } from './components/CounselingTabs'

export default function CounselingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-6">
      <CounselingTabs />
      {children}
    </div>
  )
}
