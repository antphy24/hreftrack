import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookieDomainFor, cookieOptionsFor } from '@/utils/supabase/cookies'
import { portalLoginUrl, portalPasswordUrl } from '@/lib/portal'

// Set once a browser's old track-only copy of the login cookie has been cleared (see clearHostOnlyCopies).
const CLEANED = 'track-shared-cookie'

/**
 * Before Track used the shared cookie domain, it kept its own copy of the login cookie on track.href.institute.
 * That copy has the same name as the shared one, so the browser sends both and Track may read the wrong one.
 * Expire the track-only copy once (a cookie without a Domain attribute); the shared one stays.
 */
function clearHostOnlyCopies(request: NextRequest, response: NextResponse) {
  if (!cookieDomainFor(request.headers.get('host')) || request.cookies.has(CLEANED)) return response
  for (const { name } of request.cookies.getAll()) {
    if (name.startsWith('sb-')) response.headers.append('Set-Cookie', `${name}=; Path=/; Max-Age=0; Secure; SameSite=Lax`)
  }
  response.headers.append('Set-Cookie', `${CLEANED}=1; Path=/; Max-Age=31536000; Secure; SameSite=Lax`)
  return response
}

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      db: { schema: 'track' as any },
      cookieOptions: cookieOptionsFor(request.headers.get('host')),
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          supabaseResponse = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          supabaseResponse.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          supabaseResponse = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          supabaseResponse.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  // SECURITY FIX: Use getUser() instead of getSession() to validate the JWT
  // server-side. getSession() only reads from cookies and can be forged.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname
  // A redirect keeps any login cookie getUser() just renewed; without it the browser keeps the old one.
  const redirectTo = (to: string | URL) => {
    const res = NextResponse.redirect(to)
    supabaseResponse.cookies.getAll().forEach((c) => res.cookies.set(c))
    return clearHostOnlyCopies(request, res)
  }
  const go = (to: string) => redirectTo(new URL(to, request.url))
  const goOut = (to: string) => redirectTo(to)
  const origin = request.nextUrl.origin
  // This page's address to come back to (without Next's internal "_rsc" marker of in-app navigations).
  const hereUrl = request.nextUrl.clone()
  hereUrl.searchParams.delete('_rsc')
  const here = hereUrl.href

  // HreFTrack has no login form or password page of its own: both are at the portal, which sends people back.
  // Signed out on any page: log in at the portal, then come back to this page ("/" and "/login" mean the dashboard).
  if (!user && pathname !== '/auth/signout') {
    const back = pathname === '/' || pathname === '/login' ? `${origin}/` : here
    return goOut(portalLoginUrl(back))
  }
  if (!user) return clearHostOnlyCopies(request, supabaseResponse)

  // SECURITY FIX: Always fetch role from the database. Never trust client cookies
  // for authorization decisions — they can be tampered with.
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  const role: string | null = profile?.role ?? null
  const home = role === 'admin' ? '/admin/dashboard' : role === 'student' ? '/student/dashboard' : '/no-access'

  // A first password (or one a teacher set) is changed at the portal before anything else. The portal clears this
  // flag (and Track's own needs_password_change), so it is the one to follow: every HreF app reads the same one.
  // getUser() asks the login server, so the flag is the current one.
  if (user.app_metadata?.must_change_password === true && pathname !== '/auth/signout') {
    const back = pathname === '/student/change-password' || pathname === '/' || pathname === '/login' ? `${origin}${home}` : here
    return goOut(portalPasswordUrl(back))
  }

  // Old address of Track's own password page: the portal's page, then back to the dashboard.
  if (pathname === '/student/change-password') {
    return goOut(portalPasswordUrl(`${origin}${home === '/no-access' ? '/' : home}`))
  }

  // Protect /admin routes
  // SECURITY FIX: Positive check — only allow confirmed admins.
  if (pathname.startsWith('/admin') && role !== 'admin') return go(home)

  // Protect /student routes
  if (pathname.startsWith('/student') && role !== 'student') return go(home)

  // A login with no Track account sees the no-access page; anyone with an account goes to their dashboard.
  if (pathname === '/no-access' && home !== '/no-access') return go(home)

  // Signed in on "/" or the old login address: their own side of Track.
  if (pathname === '/login' || pathname === '/') return go(home)

  return clearHostOnlyCopies(request, supabaseResponse)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
