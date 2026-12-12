import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { originFrom, portalLoginUrl } from '@/lib/portal'

export const dynamic = 'force-dynamic'

/**
 * HreFTrack has no login form of its own: everyone logs in at the href.institute portal, which sends them back.
 * The middleware already forwards /login; this page only covers the case where it did not run.
 */
export default function LoginPage() {
  const origin = originFrom(headers())
  redirect(portalLoginUrl(origin ? `${origin}/` : undefined))
}
