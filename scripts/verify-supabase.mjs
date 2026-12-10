#!/usr/bin/env node
/**
 * Verifies the configured Supabase project without printing any secret values.
 * Run with: node --env-file=.env.local scripts/verify-supabase.mjs
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "")
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const service = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY

function result(label, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`)
  return ok
}

async function request(path, key, options = {}) {
  const response = await fetch(`${url}${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(15000),
  })
  let body = null
  try {
    body = await response.json()
  } catch {
    body = null
  }
  return { status: response.status, ok: response.ok, body }
}

if (!url || !anon || !service) {
  console.error("FAIL  Missing Supabase environment variables in .env.local")
  process.exit(1)
}

let failed = false

console.log("Project URL host:", new URL(url).host)

const settings = await request("/auth/v1/settings", anon)
failed = !result("Publishable key accepted by Auth", settings.status === 200, `HTTP ${settings.status}`) || failed

const adminUnauthorized = await request("/auth/v1/admin/users?page=1&per_page=1", anon)
failed =
  !result(
    "Publishable key cannot access Auth admin API",
    adminUnauthorized.status === 401 || adminUnauthorized.status === 403,
    `HTTP ${adminUnauthorized.status}`,
  ) || failed

const adminUsers = await request("/auth/v1/admin/users?page=1&per_page=200", service)
const userCount = Array.isArray(adminUsers.body?.users) ? adminUsers.body.users.length : null
failed =
  !result(
    "Service key accepted by Auth admin API",
    adminUsers.status === 200 && userCount !== null,
    `HTTP ${adminUsers.status}${userCount !== null ? `, users: ${userCount}` : ""}`,
  ) || failed

const tables = [
  "profiles",
  "user_roles",
  "members",
  "events",
  "event_media",
  "event_registrations",
  "programs",
  "program_editions",
  "messages",
  "prayer_requests",
  "testimonies",
  "announcements",
  "media_gallery",
  "audit_logs",
  "contact_messages",
  "newsletter_subscribers",
]

console.log("\nTable access with service key:")
for (const table of tables) {
  const response = await request(`/rest/v1/${table}?select=id&limit=1`, service, {
    headers: { Prefer: "count=exact" },
  })
  const exists = response.status === 200 || response.status === 206
  console.log(`${exists ? "PASS" : "MISSING"}  ${table} — HTTP ${response.status}`)
  if (!exists && response.status !== 404) failed = true
}

const events = await request("/rest/v1/events?select=id,title,slug,publication_status,published_at,registration_enabled&limit=10", service)
const adullam = Array.isArray(events.body)
  ? events.body.find((event) => event.slug === "adullam-12-hours-prayer-retreat")
  : null
failed =
  !result(
    "Adullam event record present",
    Boolean(adullam),
    adullam ? `${adullam.title} | ${adullam.publication_status} | registration=${adullam.registration_enabled}` : "not found",
  ) || failed

const publicEvents = await request(
  "/rest/v1/events?select=id,slug&slug=eq.adullam-12-hours-prayer-retreat",
  anon,
)
const publicAdullam = Array.isArray(publicEvents.body) ? publicEvents.body.length : 0
failed =
  !result(
    "Adullam event publicly readable",
    publicEvents.status === 200 && publicAdullam === 1,
    `HTTP ${publicEvents.status}, rows: ${publicAdullam}`,
  ) || failed

const publicRegistrations = await request("/rest/v1/event_registrations?select=id&limit=1", anon)
failed =
  !result(
    "Registration rows blocked from public key",
    publicRegistrations.status === 401 || publicRegistrations.status === 403,
    `HTTP ${publicRegistrations.status}`,
  ) || failed

const serviceRegistrations = await request("/rest/v1/event_registrations?select=id&limit=1", service, {
  headers: { Prefer: "count=exact" },
})
failed =
  !result(
    "Registration rows readable with service key",
    serviceRegistrations.status === 200 || serviceRegistrations.status === 206,
    `HTTP ${serviceRegistrations.status}`,
  ) || failed

console.log(`\n${failed ? "VERIFICATION FAILED" : "VERIFICATION PASSED"}`)
process.exit(failed ? 1 : 0)
