import { createClient as createSupabaseClient } from '@supabase/supabase-js'

/**
 * Cookie-free Supabase client for reading PUBLIC data on the server.
 *
 * Unlike `utils/supabase/server.ts`, this never calls `cookies()`, so pages
 * that use it stay eligible for static rendering / ISR instead of being
 * forced into per-request rendering (which burns Vercel Active CPU on every
 * crawler hit). Use the cookie-based client only where the signed-in user
 * matters (community, auth, server actions).
 */
export async function createClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  )
}
