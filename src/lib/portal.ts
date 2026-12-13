/**
 * The href.institute portal: the only place people log in and change their shared password.
 * Locally, NEXT_PUBLIC_PORTAL_URL can point at the portal running on your computer (for example http://localhost:3000).
 */
export const PORTAL_URL = (process.env.NEXT_PUBLIC_PORTAL_URL || 'https://href.institute').replace(/\/+$/, '')

/** The portal's login, which sends the person back to `back` (a full URL on this app) afterwards. */
export function portalLoginUrl(back?: string) {
  const url = new URL('/login', PORTAL_URL)
  if (back) url.searchParams.set('next', back)
  return url.toString()
}

/** The portal's password page, which sends the person back to `back` afterwards. */
export function portalPasswordUrl(back?: string) {
  const url = new URL('/change-password', PORTAL_URL)
  if (back) url.searchParams.set('next', back)
  return url.toString()
}

/** This app's own address, from the request headers (for "come back here" links built on the server). */
export function originFrom(headers: { get(name: string): string | null }) {
  const host = headers.get('x-forwarded-host') ?? headers.get('host')
  const proto = headers.get('x-forwarded-proto') ?? 'https'
  return host ? `${proto}://${host}` : ''
}
