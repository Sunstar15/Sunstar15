const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "::1", "[::1]"])

export function getSupabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || process.env.SUPABASE_URL?.trim() || ""
}

export function getSupabasePublishableKey() {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.SUPABASE_ANON_KEY?.trim() ||
    ""
  )
}

export function getSupabaseServiceKey() {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    ""
  )
}

export function isSupabaseConfigured() {
  return Boolean(getSupabaseUrl() && getSupabasePublishableKey())
}

export function isServiceRoleConfigured() {
  return Boolean(getSupabaseUrl() && getSupabaseServiceKey())
}

export function getResendConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim() || ""
  const from = process.env.RESEND_FROM_EMAIL?.trim() || ""
  const notificationEmail =
    process.env.REGISTRATION_NOTIFICATION_EMAIL?.trim() || "gracebreedinternational@gmail.com"
  return {
    apiKey,
    from,
    notificationEmail,
    configured: Boolean(apiKey && from),
  }
}

export function normaliseOrigin(value: string | undefined | null) {
  if (!value) return null
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null
    return parsed.origin
  } catch {
    return null
  }
}

/**
 * Returns the canonical public origin only when it is a real deployment origin.
 * Localhost is deliberately excluded so QR codes can never point at a development URL.
 */
export function getPublicSiteUrl() {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
  ]

  for (const candidate of candidates) {
    if (!candidate) continue
    const withProtocol = candidate.startsWith("http") ? candidate : `https://${candidate}`
    const origin = normaliseOrigin(withProtocol)
    if (!origin) continue
    const hostname = new URL(origin).hostname
    if (LOCAL_HOSTS.has(hostname) || hostname.endsWith(".local")) continue
    return origin
  }

  return null
}

export function getRequestOrigin(request: Request) {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
  const host = forwardedHost || request.headers.get("host")?.trim()
  const protocol =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    (host && LOCAL_HOSTS.has(host.split(":")[0]) ? "http" : "https")
  if (!host) return null
  const origin = normaliseOrigin(`${protocol}://${host}`)
  if (!origin) return null
  const hostname = new URL(origin).hostname
  if (LOCAL_HOSTS.has(hostname)) return null
  return origin
}

export function getCanonicalOrigin(request?: Request) {
  return getPublicSiteUrl() || (request ? getRequestOrigin(request) : null)
}

export function isLocalHostname(hostname: string) {
  return LOCAL_HOSTS.has(hostname) || hostname.endsWith(".local")
}
