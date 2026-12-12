import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { originFrom, portalPasswordUrl } from '@/lib/portal'

export const dynamic = 'force-dynamic'

/**
 * Passwords are shared by every HreF app and changed at the portal, which sends the student back here.
 * The middleware already forwards this address; this page only covers the case where it did not run.
 */
export default function ChangePasswordPage() {
  const origin = originFrom(headers())
  redirect(portalPasswordUrl(origin ? `${origin}/student/dashboard` : undefined))
}
