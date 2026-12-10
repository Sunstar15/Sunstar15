import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env'
import { validatePrayerInput } from '@/lib/validation'
import { clientIp, rateLimit, sameOrigin } from '@/lib/rate-limit'
import { SITE } from '@/lib/site'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false, message: 'This request could not be verified.' }, { status: 403 })
  const ip = clientIp(request)
  if (!rateLimit(`prayer:ip:${ip}`, 4, 60 * 60 * 1000).allowed) {
    return NextResponse.json({ ok: false, message: 'Too many requests. Please wait before submitting another prayer request.' }, { status: 429 })
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Please submit the form again.' }, { status: 400 })
  }
  const body = (payload ?? {}) as Record<string, unknown>
  const validation = validatePrayerInput({
    fullName: String(body.fullName ?? ''),
    email: String(body.email ?? ''),
    request: String(body.request ?? ''),
    website: String(body.website ?? ''),
    startedAt: String(body.startedAt ?? ''),
  })
  if (!validation.ok) return NextResponse.json({ ok: false, errors: validation.errors, message: 'Please check the highlighted fields.' }, { status: 422 })

  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json({ ok: false, message: `Online prayer requests are not available yet. Please email ${SITE.email}.` }, { status: 503 })
  }

  const supabase = createServiceRoleClient()
  const { error } = await supabase.from('prayer_requests').insert({
    user_id: null,
    full_name: validation.value.fullName,
    request: validation.value.request,
    privacy_status: 'private',
    moderation_status: 'pending',
    assigned_to: null,
  })
  if (error) {
    console.error('Prayer request insert failed', error.code)
    return NextResponse.json({ ok: false, message: 'We could not receive your request. Please try again.' }, { status: 500 })
  }
  return NextResponse.json({ ok: true, message: 'Your prayer request has been received. Our team will pray with you.' }, { status: 201 })
}
