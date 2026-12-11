import 'server-only'
import { getResendConfig } from '@/lib/env'
import { SITE } from '@/lib/site'
import { adminNotificationEmail, participantConfirmationEmail } from '@/lib/email/templates'

type EmailMessage = { to: string; subject: string; html: string; text: string; replyTo?: string }

type SendResult = { ok: true; id: string | null } | { ok: false; error: string }

async function sendWithResend(message: EmailMessage): Promise<SendResult> {
  const config = getResendConfig()
  if (!config.configured) {
    return { ok: false, error: 'Resend is not configured (RESEND_API_KEY and RESEND_FROM_EMAIL are required).' }
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: config.from,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        reply_to: message.replyTo || SITE.email,
      }),
      // Keep the best-effort email call below common serverless function
      // limits so a stalled provider cannot abort a saved registration.
      signal: AbortSignal.timeout(5000),
    })

    const payload = (await response.json().catch(() => ({}))) as { id?: string; message?: string; error?: string }
    if (!response.ok) {
      return { ok: false, error: payload.message || payload.error || `Resend returned HTTP ${response.status}.` }
    }
    return { ok: true, id: payload.id ?? null }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Email delivery request failed.' }
  }
}

export type RegistrationEmailStatus = 'sent' | 'partial' | 'failed' | 'not_configured'

export async function sendRegistrationEmails(data: {
  fullName: string
  email: string
  phone: string
  church: string | null
  city: string
  reference: string
}) {
  const config = getResendConfig()
  if (!config.configured) {
    return {
      status: 'not_configured' as RegistrationEmailStatus,
      detail: 'Email provider is not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL (with a verified sending domain).',
    }
  }

  const confirmation = participantConfirmationEmail(data)
  const notification = adminNotificationEmail(data)

  const [participantResult, adminResult] = await Promise.all([
    sendWithResend({
      to: data.email,
      subject: confirmation.subject,
      html: confirmation.html,
      text: confirmation.text,
    }),
    sendWithResend({
      to: config.notificationEmail,
      subject: notification.subject,
      html: notification.html,
      text: notification.text,
      replyTo: data.email,
    }),
  ])

  const successCount = Number(participantResult.ok) + Number(adminResult.ok)
  const errors = [participantResult, adminResult]
    .filter((result): result is { ok: false; error: string } => !result.ok)
    .map((result) => result.error)

  return {
    status: (successCount === 2 ? 'sent' : successCount === 1 ? 'partial' : 'failed') as RegistrationEmailStatus,
    detail: errors.length ? errors.join(' | ').slice(0, 900) : null,
  }
}

export async function sendContactNotification(data: {
  fullName: string
  email: string
  phone: string
  subject: string
  message: string
}) {
  const config = getResendConfig()
  if (!config.configured) return { status: 'not_configured' as const, detail: null }

  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#f4f2ec;padding:24px;color:#17191e;">
    <div style="max-width:620px;margin:auto;background:#fff;border:1px solid #e5e0d4;">
      <div style="background:#101f4d;color:#fff;padding:24px 28px;border-bottom:4px solid #d6ae55;"><strong style="font-size:20px;">${SITE.shortName}</strong><div style="font-size:11px;color:#e8cb80;letter-spacing:2px;margin-top:6px;">WEBSITE CONTACT MESSAGE</div></div>
      <div style="padding:26px 28px;font-size:14px;line-height:1.7;">
        <p><strong>From:</strong> ${escapeValue(data.fullName)} &lt;${escapeValue(data.email)}&gt;</p>
        <p><strong>Phone:</strong> ${escapeValue(data.phone || 'Not provided')}</p>
        <p><strong>Subject:</strong> ${escapeValue(data.subject)}</p>
        <hr style="border:0;border-top:1px solid #e5e0d4;margin:18px 0;">
        <p style="white-space:pre-wrap;">${escapeValue(data.message)}</p>
      </div>
    </div>
  </body></html>`
  const result = await sendWithResend({
    to: config.notificationEmail,
    subject: `Website message — ${data.subject}`,
    html,
    text: `From: ${data.fullName} <${data.email}>\nPhone: ${data.phone || 'Not provided'}\nSubject: ${data.subject}\n\n${data.message}`,
    replyTo: data.email,
  })
  return result.ok ? { status: 'sent' as const, detail: null } : { status: 'failed' as const, detail: result.error }
}

function escapeValue(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}
