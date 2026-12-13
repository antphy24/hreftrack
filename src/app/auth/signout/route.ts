import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import { portalLoginUrl } from '@/lib/portal'

/** Logs out (the login is shared, so every HreF app in this browser), then shows the portal's login. */
export async function POST() {
  const supabase = createClient()

  // Check if a user's logged in
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    // Only this browser: other devices stay logged in (same as HreFClass, HreFCode and HreFAstro).
    await supabase.auth.signOut({ scope: 'local' })
  }

  revalidatePath('/', 'layout')

  // 303: the browser follows with a GET, as the portal's /login expects.
  const response = NextResponse.redirect(portalLoginUrl(), { status: 303 })

  // SECURITY FIX: Clear custom auth cookies on sign-out to prevent
  // stale role data from being inherited by the next user who logs in.
  response.cookies.delete('user-role')
  response.cookies.delete('needs-password-change')

  return response
}
