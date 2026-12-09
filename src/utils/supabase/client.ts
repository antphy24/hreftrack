import { createBrowserClient } from '@supabase/ssr'
import { cookieOptionsFor } from './cookies'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      db: { schema: 'track' as any },
      cookieOptions: cookieOptionsFor(typeof window !== 'undefined' ? window.location.host : null),
    }
  )
}
