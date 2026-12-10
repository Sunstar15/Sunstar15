import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { getSupabasePublishableKey, getSupabaseServiceKey, getSupabaseUrl } from '@/lib/env'

export async function createClient() {
  const url = getSupabaseUrl()
  const key = getSupabasePublishableKey()

  if (!url || !key) {
    throw new Error(
      'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) to the environment.',
    )
  }

  const cookieStore = await cookies()
  return createServerClient(url, key, {
    cookieOptions: { secure: process.env.NODE_ENV === 'production' },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (items) => {
        try {
          items.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Server Components cannot write cookies; the proxy refreshes them.
        }
      },
    },
  })
}

/**
 * Privileged server-only client. Never import this module into a Client Component.
 * Used only for operations that cannot be safely performed with RLS, such as public
 * registration inserts and email delivery status updates.
 */
export function createServiceRoleClient() {
  const url = getSupabaseUrl()
  const key = getSupabaseServiceKey()

  if (!url || !key) {
    throw new Error(
      'The Supabase service role key is not configured. Set SUPABASE_SERVICE_ROLE_KEY in the server environment.',
    )
  }

  return createSupabaseClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
