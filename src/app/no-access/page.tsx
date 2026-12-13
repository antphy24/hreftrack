import { Logo } from '@/components/Logo'
import { InstituteMark } from '@/components/FamilyBar'
import { PORTAL_URL } from '@/lib/portal'

export const dynamic = 'force-dynamic'

/**
 * Signed in with an HreF login that has no HreFTrack account (no track profile, or removed from Track).
 * Logins are shared by every HreF app, so this used to be an error on Track's own login form.
 */
export default function NoAccessPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-slate-50 px-4 py-16 text-slate-950" style={{ colorScheme: 'light' }}>
      <Logo variant="light" className="text-2xl font-[650] tracking-[-0.02em]" iconClassName="mr-2.5 h-10 w-10" />

      <div className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-semibold">No HreFTrack access</h1>
        <p className="text-sm text-slate-600">Your HreF login works, but it does not have access to HreFTrack. Ask your teacher.</p>
        <a
          href={PORTAL_URL}
          className="flex w-full items-center justify-center rounded-[10px] bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          Go to my HreF apps
        </a>
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="flex w-full items-center justify-center rounded-[10px] border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            Log in as someone else
          </button>
        </form>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-slate-600">
        <InstituteMark className="h-3.5 w-3.5" />
        HreF Institute
      </p>
    </div>
  )
}
