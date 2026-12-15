import { Sparkles, ListChecks, Languages, ArrowRight } from 'lucide-react'
import Link from 'next/link'

// The "Today" title, the date and the greeting come from the student layout (the same header as the other HreF apps).
const cards = [
  { title: 'English Hours', desc: 'Log your speaking practice or report a peer.', icon: Languages, href: '/student/english-hours' },
  { title: 'Action Plan', desc: "Tick off today's Adab items. Submit it every day.", icon: ListChecks, href: '/student/action-plan' },
  { title: 'Mabbeppa', desc: 'Report your cleaning duty.', icon: Sparkles, href: '/student/mabbeppa' },
]

export default function StudentDashboard() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <Link
          key={card.href}
          href={card.href}
          className="group flex h-full flex-col rounded-xl border bg-card p-5 transition-colors duration-150 ease-out hover:border-input hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="mb-4 flex size-10 items-center justify-center rounded-[10px] border text-muted-foreground">
            <card.icon className="size-5" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold text-foreground">{card.title}</h2>
          <p className="mt-1 flex-1 text-sm text-muted-foreground">{card.desc}</p>
          <span className="mt-4 flex items-center text-sm font-medium text-muted-foreground transition-colors duration-150 group-hover:text-foreground">
            Open <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
          </span>
        </Link>
      ))}
    </div>
  )
}
