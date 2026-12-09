import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookieDomainFor, cookieOptionsFor } from '@/utils/supabase/cookies'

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

  // SECURITY FIX: Always fetch role from the database. Never trust client cookies
  // for authorization decisions — they can be tampered with.
  async function getUserRoleAndStatus() {
    if (!user) {
      return { role: null, needsPasswordChange: false }
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, needs_password_change')
      .eq('id', user.id)
      .single()

    return {
      role: profile?.role ?? null,
      needsPasswordChange: profile?.needs_password_change === true,
    }
  }

  // Protect /admin routes
  if (pathname.startsWith('/admin')) {
    if (!user) {
      return clearHostOnlyCopies(request, NextResponse.redirect(new URL('/login', request.url)))
    }
    const { role } = await getUserRoleAndStatus()
    // SECURITY FIX: Positive check — only allow confirmed admins.
    // Previously only blocked role === 'student', allowing undefined/null roles through.
    if (role !== 'admin') {
      if (role === 'student') {
        return clearHostOnlyCopies(request, NextResponse.redirect(new URL('/student/dashboard', request.url)))
      }
      return clearHostOnlyCopies(request, NextResponse.redirect(new URL('/login', request.url)))
    }
  }

  // Protect /student routes
  if (pathname.startsWith('/student')) {
    if (!user) {
      return clearHostOnlyCopies(request, NextResponse.redirect(new URL('/login', request.url)))
    }
    const { role, needsPasswordChange } = await getUserRoleAndStatus()
    if (role === 'admin') {
      return clearHostOnlyCopies(request, NextResponse.redirect(new URL('/admin/dashboard', request.url)))
    }
    if (role !== 'student') {
      return clearHostOnlyCopies(request, NextResponse.redirect(new URL('/login', request.url)))
    }
    if (needsPasswordChange && pathname !== '/student/change-password') {
      return clearHostOnlyCopies(request, NextResponse.redirect(new URL('/student/change-password', request.url)))
    }
  }

  // If user is already logged in and hits /login or root, redirect to their dashboard
  if ((pathname === '/login' || pathname === '/') && user) {
    const { role, needsPasswordChange } = await getUserRoleAndStatus()
    if (role === 'admin') {
      return clearHostOnlyCopies(request, NextResponse.redirect(new URL('/admin/dashboard', request.url)))
    }
    if (role === 'student') {
      if (needsPasswordChange) {
        return clearHostOnlyCopies(request, NextResponse.redirect(new URL('/student/change-password', request.url)))
      }
      return clearHostOnlyCopies(request, NextResponse.redirect(new URL('/student/dashboard', request.url)))
    }
  }

  return clearHostOnlyCopies(request, supabaseResponse)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
