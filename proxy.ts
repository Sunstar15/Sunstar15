import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabasePublishableKey, getSupabaseUrl } from '@/lib/env'

export async function proxy(request: NextRequest) {
  const url = getSupabaseUrl()
  const key = getSupabasePublishableKey()

  // Configuration failures must not make every protected route crash with a 500.
  if (!url || !key) return NextResponse.next({ request })

  let response = NextResponse.next({ request })
  const supabase = createServerClient(url, key, {
    cookieOptions: { secure: process.env.NODE_ENV === 'production' },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (items) => {
        items.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        items.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })

  try {
    await supabase.auth.getUser()
  } catch {
    // A transient auth service problem should not take down the public website.
  }

  return response
}

export const config = { matcher: ['/auth/:path*', '/membership/:path*', '/admin/:path*'] }
