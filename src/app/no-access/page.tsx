import { Wordmark } from '@/components/Logo'
import { InstituteMark } from '@/components/FamilyBar'
import { PORTAL_URL } from '@/lib/portal'

export const dynamic = 'force-dynamic'

/**
 * Signed in with an HreF login that has no HreFTrack account (no track profile, or removed from Track).
 * Logins are shared by every HreF app, so this used to be an error on Track's own login form.
 */
export default function NoAccessPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background px-4 py-16 text-foreground">
      <Wordmark size="lg" />

      <div className="w-full max-w-sm space-y-4 rounded-2xl border bg-card p-6">
        <h1 className="text-xl font-semibold">No HreFTrack access</h1>
        <p className="text-sm text-muted-foreground">Your HreF login works, but it does not have access to HreFTrack. Ask your teacher.</p>
        <a
          href={PORTAL_URL}
          className="flex w-full items-center justify-center rounded-[10px] bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Go to my HreF apps
        </a>
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="flex w-full items-center justify-center rounded-[10px] border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Log in as someone else
          </button>
        </form>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <InstituteMark className="size-3.5" />
        HreF Institute
      </p>
    </div>
  )
}
