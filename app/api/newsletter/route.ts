import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env'
import { validateNewsletterEmail } from '@/lib/validation'
import { clientIp, rateLimit, sameOrigin } from '@/lib/rate-limit'
import { SITE } from '@/lib/site'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false, message: 'This request could not be verified.' }, { status: 403 })
  const ip = clientIp(request)
  if (!rateLimit(`newsletter:ip:${ip}`, 5, 60 * 60 * 1000).allowed) {
    return NextResponse.json({ ok: false, message: 'Too many requests. Please wait and try again.' }, { status: 429 })
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Please submit the form again.' }, { status: 400 })
  }
  const body = (payload ?? {}) as Record<string, unknown>
  const validation = validateNewsletterEmail({ email: String(body.email ?? ''), website: String(body.website ?? '') })
  if (!validation.ok) return NextResponse.json({ ok: false, message: validation.error }, { status: 422 })

  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json({ ok: false, message: `Subscriptions are not available yet. Please email ${SITE.email}.` }, { status: 503 })
  }

  const supabase = createServiceRoleClient()
  const { error } = await supabase
    .from('newsletter_subscribers')
    .upsert(
      { email: validation.value, status: 'subscribed', source: 'website' },
      { onConflict: 'email' },
    )
  if (error) {
    console.error('Newsletter insert failed', error.code)
    return NextResponse.json({ ok: false, message: 'We could not add your address. Please try again.' }, { status: 500 })
  }
  return NextResponse.json({ ok: true, message: 'Thank you. You are subscribed to ministry updates.' }, { status: 201 })
}
