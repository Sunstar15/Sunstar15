import { NextResponse } from 'next/server'
import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { insertRegistration, findPublishedAdullamEvent } from '@/lib/registrations'
import { validateRegistrationInput } from '@/lib/validation'
import { clientIp, rateLimit, sameOrigin } from '@/lib/rate-limit'
import { sendRegistrationEmails, type RegistrationEmailStatus } from '@/lib/email/send'
import { ADULLAM_EVENT, SITE } from '@/lib/site'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function json(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return json({ ok: false, code: 'forbidden', message: 'This request could not be verified.' }, 403)
  }

  const ip = clientIp(request)
  const ipLimit = rateLimit(`registration:ip:${ip}`, 6, 10 * 60 * 1000)
  if (!ipLimit.allowed) {
    return json(
      { ok: false, code: 'rate_limited', message: 'Too many registration attempts. Please wait a few minutes and try again.' },
      429,
    )
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return json({ ok: false, code: 'invalid_request', message: 'Please submit the registration form again.' }, 400)
  }

  if (!payload || typeof payload !== 'object') {
    return json({ ok: false, code: 'invalid_request', message: 'Please submit the registration form again.' }, 400)
  }

  const body = payload as Record<string, unknown>
  const validation = validateRegistrationInput({
    fullName: String(body.fullName ?? ''),
    email: String(body.email ?? ''),
    phone: String(body.phone ?? ''),
    church: String(body.church ?? ''),
    city: String(body.city ?? ''),
    consent: body.consent === true,
    website: String(body.website ?? ''),
    startedAt: String(body.startedAt ?? ''),
  })

  if (!validation.ok) {
    return json({ ok: false, code: 'validation', errors: validation.errors, message: 'Please check the highlighted fields.' }, 422)
  }

  const emailLimit = rateLimit(`registration:email:${validation.value.email}`, 3, 60 * 60 * 1000)
  if (!emailLimit.allowed) {
    return json(
      { ok: false, code: 'rate_limited', message: 'A registration for this email was submitted recently. Please check your inbox or contact the ministry.' },
      429,
    )
  }

  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return json(
      {
        ok: false,
        code: 'not_configured',
        message: `Online registration is not available yet. Please contact ${SITE.email} to register.`,
      },
      503,
    )
  }

  try {
    const supabase = createServiceRoleClient()
    const event = await findPublishedAdullamEvent(supabase)
    if (!event) {
      return json(
        {
          ok: false,
          code: 'event_unavailable',
          message: `Registration is not open at this moment. Please contact ${SITE.email} for assistance.`,
        },
        503,
      )
    }

    const result = await insertRegistration(supabase, event.id, validation.value)
    if (!result.ok) {
      if (result.reason === 'duplicate') {
        return json(
          {
            ok: false,
            code: 'duplicate',
            message: 'This email address is already registered for Adullam. If you need help, contact the ministry with your details.',
          },
          409,
        )
      }
      return json({ ok: false, code: 'database', message: result.message }, 500)
    }

    // The registration is already saved at this point. Email delivery is best
    // effort and must never turn a successful registration into an error.
    let emailStatus: RegistrationEmailStatus = 'failed'
    let emailDetail: string | null = 'Email delivery could not be completed.'

    try {
      const emailResult = await sendRegistrationEmails({
        ...validation.value,
        reference: result.reference,
      })
      emailStatus = emailResult.status
      emailDetail = emailResult.detail
    } catch (error) {
      emailDetail = error instanceof Error ? error.message.slice(0, 900) : 'Email delivery failed.'
      console.error('Registration saved but email delivery failed', error instanceof Error ? error.name : 'unknown error')
    }

    try {
      const { error: updateError } = await supabase
        .from('event_registrations')
        .update({
          email_status: emailStatus,
          email_error: emailDetail,
          updated_at: new Date().toISOString(),
        })
        .eq('id', result.id)

      if (updateError) {
        console.error('Unable to update registration email status', updateError.code)
      }
    } catch (error) {
      console.error('Unable to update registration email status', error instanceof Error ? error.name : 'unknown error')
    }

    return json(
      {
        ok: true,
        reference: result.reference,
        registeredAt: result.registeredAt,
        emailStatus,
        event: {
          title: ADULLAM_EVENT.title,
          theme: ADULLAM_EVENT.theme,
          date: ADULLAM_EVENT.dateLabel,
          time: ADULLAM_EVENT.timeLabel,
          venue: ADULLAM_EVENT.address,
        },
      },
      201,
    )
  } catch (error) {
    console.error('Registration failed', error instanceof Error ? error.message : 'unknown error')
    return json(
      {
        ok: false,
        code: 'server_error',
        message: `We could not complete your registration. Please try again or contact ${SITE.email}.`,
      },
      500,
    )
  }
}
