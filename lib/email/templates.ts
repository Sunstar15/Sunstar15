import { ADULLAM_EVENT, SITE } from '@/lib/site'

export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

type RegistrationEmailData = {
  fullName: string
  email: string
  phone: string
  church: string | null
  city: string
  reference: string
}

function shell(content: string, preheader: string) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(ADULLAM_EVENT.shortTitle)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f2ec;color:#17191e;font-family:Arial,Helvetica,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ec;padding:28px 12px;">
  <tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border:1px solid #e5e0d4;">
      <tr>
        <td style="background:#101f4d;padding:28px 32px;border-bottom:4px solid #d6ae55;">
          <div style="font-size:11px;letter-spacing:3px;color:#e8cb80;font-weight:bold;">${escapeHtml(SITE.declaration)}</div>
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:27px;line-height:1.2;color:#ffffff;margin-top:10px;">${escapeHtml(SITE.name)}</div>
          <div style="font-size:11px;color:#c9cfdf;margin-top:7px;">${escapeHtml(SITE.identity)}</div>
        </td>
      </tr>
      <tr><td style="padding:32px;">${content}</td></tr>
      <tr>
        <td style="background:#f8f7f3;border-top:1px solid #e5e0d4;padding:22px 32px;font-size:11px;line-height:1.7;color:#666a73;">
          <strong style="color:#101f4d;">${escapeHtml(SITE.motto)}</strong><br>
          ${escapeHtml(SITE.name)} · ${escapeHtml(SITE.address)}<br>
          <a href="mailto:${escapeHtml(SITE.email)}" style="color:#152e78;">${escapeHtml(SITE.email)}</a>
        </td>
      </tr>
    </table>
    <div style="max-width:620px;margin:14px auto 0;font-size:10px;line-height:1.6;color:#8b8d94;text-align:center;">
      This email was sent because of a registration submitted on the ${escapeHtml(SITE.shortName)} website.
    </div>
  </td></tr>
</table>
</body>
</html>`
}

function eventFacts() {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e0d4;background:#fbfaf7;margin:20px 0;">
    <tr><td style="padding:16px 18px;border-bottom:1px solid #e5e0d4;"><span style="font-size:10px;letter-spacing:1.5px;color:#8a6b2e;font-weight:bold;">DATE</span><div style="font-size:14px;margin-top:5px;color:#252a36;">${escapeHtml(ADULLAM_EVENT.dateLabel)}</div></td></tr>
    <tr><td style="padding:16px 18px;border-bottom:1px solid #e5e0d4;"><span style="font-size:10px;letter-spacing:1.5px;color:#8a6b2e;font-weight:bold;">TIME</span><div style="font-size:14px;margin-top:5px;color:#252a36;">${escapeHtml(ADULLAM_EVENT.timeLabel)}</div><div style="font-size:11px;color:#70737a;margin-top:3px;">6:00 PM Friday to 6:00 AM Saturday (WAT)</div></td></tr>
    <tr><td style="padding:16px 18px;"><span style="font-size:10px;letter-spacing:1.5px;color:#8a6b2e;font-weight:bold;">VENUE</span><div style="font-size:14px;margin-top:5px;color:#252a36;">${escapeHtml(ADULLAM_EVENT.address)}</div></td></tr>
  </table>`
}

export function participantConfirmationEmail(data: RegistrationEmailData) {
  const content = `
    <p style="margin:0 0 8px;font-size:11px;letter-spacing:2px;color:#8a6b2e;font-weight:bold;">REGISTRATION CONFIRMED</p>
    <h1 style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.16;color:#101f4d;font-weight:400;">You are registered for ${escapeHtml(ADULLAM_EVENT.shortTitle)}.</h1>
    <p style="margin:0 0 18px;font-size:14px;line-height:1.7;color:#555b68;">Dear ${escapeHtml(data.fullName)}, thank you for registering. Please keep this email and your registration reference. Present the reference at the welcome desk.</p>
    <div style="background:#101f4d;color:#ffffff;padding:18px 20px;margin:20px 0;">
      <div style="font-size:10px;letter-spacing:2px;color:#e8cb80;font-weight:bold;">YOUR REGISTRATION REFERENCE</div>
      <div style="font-family:Georgia,'Times New Roman',serif;font-size:25px;letter-spacing:1px;margin-top:8px;">${escapeHtml(data.reference)}</div>
    </div>
    <h2 style="margin:22px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#101f4d;font-weight:400;">${escapeHtml(ADULLAM_EVENT.title)}</h2>
    <p style="margin:8px 0 0;font-size:13px;line-height:1.7;color:#555b68;"><strong>Theme:</strong> ${escapeHtml(ADULLAM_EVENT.theme)}</p>
    ${eventFacts()}
    <p style="margin:18px 0 0;font-size:13px;line-height:1.7;color:#555b68;">Come expectant for a night of prayer, pressing and prevailing. Please arrive early for accreditation. If you need to change or cancel your registration, contact us at <a href="mailto:${escapeHtml(SITE.email)}" style="color:#152e78;">${escapeHtml(SITE.email)}</a>.</p>
    <p style="margin:22px 0 0;font-size:13px;line-height:1.7;color:#555b68;"><strong>${escapeHtml(SITE.tagline)}</strong><br>${escapeHtml(SITE.motto)}</p>
  `
  return {
    subject: `Registration confirmed — ${ADULLAM_EVENT.shortTitle} (${data.reference})`,
    html: shell(content, `Your registration reference is ${data.reference}.`),
    text: `Dear ${data.fullName},\n\nYou are registered for ${ADULLAM_EVENT.title}.\n\nRegistration reference: ${data.reference}\nTheme: ${ADULLAM_EVENT.theme}\nDate: ${ADULLAM_EVENT.dateLabel}\nTime: ${ADULLAM_EVENT.timeLabel}\nVenue: ${ADULLAM_EVENT.address}\n\nPlease present your reference at the welcome desk. Contact ${SITE.email} for assistance.\n\n${SITE.motto}`,
  }
}

export function adminNotificationEmail(data: RegistrationEmailData) {
  const content = `
    <p style="margin:0 0 8px;font-size:11px;letter-spacing:2px;color:#8a6b2e;font-weight:bold;">NEW EVENT REGISTRATION</p>
    <h1 style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.18;color:#101f4d;font-weight:400;">A participant has registered for Adullam.</h1>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e0d4;background:#fbfaf7;margin:18px 0;">
      <tr><td style="padding:14px 16px;border-bottom:1px solid #e5e0d4;"><strong>Reference</strong><br>${escapeHtml(data.reference)}</td></tr>
      <tr><td style="padding:14px 16px;border-bottom:1px solid #e5e0d4;"><strong>Full name</strong><br>${escapeHtml(data.fullName)}</td></tr>
      <tr><td style="padding:14px 16px;border-bottom:1px solid #e5e0d4;"><strong>Email</strong><br><a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a></td></tr>
      <tr><td style="padding:14px 16px;border-bottom:1px solid #e5e0d4;"><strong>Phone</strong><br>${escapeHtml(data.phone)}</td></tr>
      <tr><td style="padding:14px 16px;border-bottom:1px solid #e5e0d4;"><strong>Church / ministry</strong><br>${data.church ? escapeHtml(data.church) : 'Not provided'}</td></tr>
      <tr><td style="padding:14px 16px;"><strong>City / location</strong><br>${escapeHtml(data.city)}</td></tr>
    </table>
    <p style="margin:18px 0 0;font-size:13px;line-height:1.7;color:#555b68;">Manage this registration in the administrator dashboard under <strong>Event registrations</strong>. A CSV export is available there.</p>
  `
  return {
    subject: `New Adullam registration — ${data.fullName} (${data.reference})`,
    html: shell(content, `New registration from ${data.fullName}.`),
    text: `New registration for ${ADULLAM_EVENT.title}\n\nReference: ${data.reference}\nName: ${data.fullName}\nEmail: ${data.email}\nPhone: ${data.phone}\nChurch: ${data.church || 'Not provided'}\nCity: ${data.city}`,
  }
}
