import type { CookieOptionsWithName } from '@supabase/ssr'

/**
 * HreFTrack shares its login with the other HreF apps on href-school (Portal, HreFSpeak). In production those apps
 * keep the session cookie on ".href.institute" (COOKIE_DOMAIN). Track must use the same domain: if it keeps its own
 * copy on track.href.institute, the browser sends two cookies with the same name, Track can read the other app's
 * copy, and the person is sent back to /login.
 *
 * The domain is only used when the page is actually on it, so preview URLs (*.vercel.app) and localhost keep a
 * cookie on their own host and logging in still works there.
 */
export function cookieDomainFor(host: string | null | undefined): string | undefined {
  const wanted = (process.env.NEXT_PUBLIC_COOKIE_DOMAIN || '').trim()
  if (!wanted || !host) return undefined
  const bare = wanted.replace(/^\./, '')
  const hostname = host.split(':')[0].toLowerCase()
  return hostname === bare || hostname.endsWith('.' + bare) ? wanted : undefined
}

export function cookieOptionsFor(host: string | null | undefined): CookieOptionsWithName | undefined {
  const domain = cookieDomainFor(host)
  return domain ? { domain, path: '/', sameSite: 'lax', secure: true } : undefined
}
