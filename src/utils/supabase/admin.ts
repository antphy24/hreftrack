import { createClient } from '@supabase/supabase-js'

/**
 * Creates a Supabase client with the service_role key.
 * This bypasses RLS and should ONLY be used in server-side code
 * for admin operations like creating/deleting auth users.
 * 
 * NEVER expose this client to the browser.
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables. ' +
      'These are required for admin operations.'
    )
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    // Track's tables; use .schema('core') for the shared people list.
    db: { schema: 'track' as any },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      fetch: (url, options) => {
        return fetch(url, { ...options, cache: 'no-store' })
      }
    }
  })
}
