import { createBrowserClient } from "@supabase/ssr"
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/env"

let browserClient: ReturnType<typeof createBrowserClient> | null = null

export function createClient() {
  const url = getSupabaseUrl()
  const key = getSupabasePublishableKey()

  if (!url || !key) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).",
    )
  }

  if (!browserClient) {
    browserClient = createBrowserClient(url, key, {
      cookieOptions: { secure: process.env.NODE_ENV === "production" },
    })
  }

  return browserClient
}
