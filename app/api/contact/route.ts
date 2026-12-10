import { NextResponse } from 'next/server'
import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { validateContactInput } from '@/lib/validation'
import { clientIp, rateLimit, sameOrigin } from '@/lib/rate-limit'
import { sendContactNotification } from '@/lib/email/send'
import { SITE } from '@/lib/site'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ ok: false, message: 'This request could not be verified.' }, 403)

  const ip = clientIp(request)
  if (!rateLimit(`contact:ip:${ip}`, 5, 60 * 60 * 1000).allowed) {
    return json({ ok: false, message: 'Too many messages sent. Please wait and try again.' }, 429)
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return json({ ok: false, message: 'Please submit the contact form again.' }, 400)
  }
  const body = (payload ?? {}) as Record<string, unknown>

  const validation = validateContactInput({
    fullName: String(body.fullName ?? ''),
    email: String(body.email ?? ''),
    phone: String(body.phone ?? ''),
    subject: String(body.subject ?? ''),
    message: String(body.message ?? ''),
    website: String(body.website ?? ''),
    startedAt: String(body.startedAt ?? ''),
  })

  if (!validation.ok) return json({ ok: false, errors: validation.errors, message: 'Please check the highlighted fields.' }, 422)

  if (!rateLimit(`contact:email:${validation.value.email}`, 3, 60 * 60 * 1000).allowed) {
    return json({ ok: false, message: 'A recent message from this email address was already received. Please wait before sending another.' }, 429)
  }

  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return json(
      { ok: false, code: 'not_configured', message: `Online messages are not available yet. Please email ${SITE.email} directly.` },
      503,
    )
  }

  try {
    const supabase = createServiceRoleClient()
    const { error } = await supabase.from('contact_messages').insert({
      full_name: validation.value.fullName,
      email: validation.value.email,
      phone: validation.value.phone || null,
      subject: validation.value.subject,
      message: validation.value.message,
      status: 'new',
      source: 'website',
    })

    if (error) {
      console.error('Contact message insert failed', error.code)
      return json({ ok: false, message: `We could not send your message. Please email ${SITE.email} directly.` }, 500)
    }

    const emailResult = await sendContactNotification(validation.value)
    if (emailResult.status === 'failed') console.error('Contact notification email failed', emailResult.detail)

    return json({ ok: true, message: 'Thank you. Your message has been received.' }, 201)
  } catch (error) {
    console.error('Contact form failed', error instanceof Error ? error.message : 'unknown error')
    return json({ ok: false, message: `We could not send your message. Please email ${SITE.email} directly.` }, 500)
  }
}
