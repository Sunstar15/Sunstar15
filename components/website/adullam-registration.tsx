"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { ArrowRight, CalendarPlus, CheckCircle2, Download, Loader2, Mail, ShieldCheck } from "lucide-react"
import { ADULLAM_EVENT, SITE } from "@/lib/site"

type Success = {
  reference: string
  emailStatus: "sent" | "partial" | "failed" | "not_configured"
  registeredAt: string
}

type FieldErrors = Record<string, string>

const emailMessages: Record<Success["emailStatus"], string> = {
  sent: "A confirmation email has been sent to your address, and the ministry registration desk has been notified.",
  partial: "Your registration is received. One confirmation email could not be delivered, so email confirmation is temporarily unavailable. Please keep your reference.",
  failed: "Your registration is received. Email confirmation is temporarily unavailable right now. Please keep your reference and present it at the welcome desk.",
  not_configured: "Your registration is received. Email confirmation is temporarily unavailable on this deployment. Please keep your reference and present it at the welcome desk.",
}

function buildCalendarFile(reference: string) {
  const start = "20261211T170000Z"
  const end = "20261212T050000Z"
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Grace Breed International Ministries//Adullam 2026//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${reference}@gracebreedinternational`,
    "DTSTAMP:20261210T000000Z",
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${ADULLAM_EVENT.title}`,
    `DESCRIPTION:${ADULLAM_EVENT.theme} — Registration reference: ${reference}`,
    `LOCATION:${ADULLAM_EVENT.address}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
  return lines.join("\r\n")
}

export function AdullamRegistrationForm({ qrEnabled }: { qrEnabled: boolean }) {
  const [startedAt] = useState(() => String(Date.now()))
  const [pending, setPending] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [message, setMessage] = useState("")
  const [success, setSuccess] = useState<Success | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setPending(true)
    setErrors({})
    setMessage("")

    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: data.get("fullName"),
          email: data.get("email"),
          phone: data.get("phone"),
          church: data.get("church"),
          city: data.get("city"),
          consent: data.get("consent") === "on",
          website: data.get("website"),
          startedAt,
        }),
      })
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean
        reference?: string
        registeredAt?: string
        emailStatus?: Success["emailStatus"]
        message?: string
        errors?: FieldErrors
      }

      if (!response.ok || !result.ok) {
        setErrors(result.errors ?? {})
        setMessage(result.message || "We could not complete your registration. Please try again.")
        return
      }

      setSuccess({
        reference: result.reference as string,
        emailStatus: result.emailStatus ?? "not_configured",
        registeredAt: result.registeredAt ?? new Date().toISOString(),
      })
      form.reset()
    } catch {
      setMessage("Unable to reach the registration service. Please check your connection and try again.")
    } finally {
      setPending(false)
    }
  }

  function downloadCalendar(reference: string) {
    const blob = new Blob([buildCalendarFile(reference)], { type: "text/calendar;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "adullam-2026-prayer-retreat.ics"
    anchor.click()
    URL.revokeObjectURL(url)
  }

  if (success) {
    return (
      <section className="adullam-success" aria-live="polite" aria-labelledby="registration-success-title">
        <CheckCircle2 aria-hidden="true" />
        <span className="eyebrow"><span className="eyebrow-line" /> REGISTRATION RECEIVED</span>
        <h3 id="registration-success-title">You are registered for Adullam.</h3>
        <p>Please save your unique registration reference. Present it at the welcome desk on arrival.</p>
        <div className="adullam-reference">
          <span>YOUR REGISTRATION REFERENCE</span>
          <strong>{success.reference}</strong>
        </div>
        <div className="adullam-success-facts">
          <span>{ADULLAM_EVENT.dateLabel}</span>
          <span>{ADULLAM_EVENT.timeLabel}</span>
          <span>{ADULLAM_EVENT.address}</span>
        </div>
        <p className="adullam-email-note"><Mail size={16} aria-hidden="true" /> {emailMessages[success.emailStatus]}</p>
        <div className="adullam-success-actions">
          <button type="button" className="button button-dark" onClick={() => downloadCalendar(success.reference)}>
            <CalendarPlus size={16} /> Add to calendar
          </button>
          {qrEnabled && (
            <a className="button button-outline-dark" href="/api/qr/registration?download=1" download>
              <Download size={16} /> Download event QR
            </a>
          )}
          <button type="button" className="text-link adullam-reset" onClick={() => setSuccess(null)}>
            Register another participant <ArrowRight size={15} />
          </button>
        </div>
        <p className="adullam-privacy-note"><ShieldCheck size={15} aria-hidden="true" /> Your information is used only to administer this event. It is not visible to other participants.</p>
      </section>
    )
  }

  return (
    <form className="adullam-form" onSubmit={handleSubmit} noValidate>
      <div className="adullam-form-grid">
        <label htmlFor="adullam-name">
          Full name <span aria-hidden="true">*</span>
          <input id="adullam-name" name="fullName" autoComplete="name" maxLength={120} required aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "adullam-name-error" : undefined} placeholder="Your full name" />
          {errors.fullName && <small id="adullam-name-error" className="field-error">{errors.fullName}</small>}
        </label>
        <label htmlFor="adullam-email">
          Email address <span aria-hidden="true">*</span>
          <input id="adullam-email" name="email" type="email" autoComplete="email" maxLength={254} required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "adullam-email-error" : undefined} placeholder="you@example.com" />
          {errors.email && <small id="adullam-email-error" className="field-error">{errors.email}</small>}
        </label>
        <label htmlFor="adullam-phone">
          Phone number <span aria-hidden="true">*</span>
          <input id="adullam-phone" name="phone" type="tel" autoComplete="tel" maxLength={25} required aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "adullam-phone-error" : undefined} placeholder="+234 800 000 0000" />
          {errors.phone && <small id="adullam-phone-error" className="field-error">{errors.phone}</small>}
        </label>
        <label htmlFor="adullam-city">
          City / location <span aria-hidden="true">*</span>
          <input id="adullam-city" name="city" autoComplete="address-level2" maxLength={100} required aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? "adullam-city-error" : undefined} placeholder="Abuja" />
          {errors.city && <small id="adullam-city-error" className="field-error">{errors.city}</small>}
        </label>
        <label htmlFor="adullam-church" className="adullam-full">
          Church or ministry <span className="optional">(optional)</span>
          <input id="adullam-church" name="church" maxLength={160} aria-invalid={Boolean(errors.church)} placeholder="Your church or ministry" />
          {errors.church && <small className="field-error">{errors.church}</small>}
        </label>
      </div>

      <div className="adullam-honeypot" aria-hidden="true">
        <label htmlFor="adullam-website">Website</label>
        <input id="adullam-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="agree-check adullam-consent" htmlFor="adullam-consent">
        <input id="adullam-consent" name="consent" type="checkbox" required aria-invalid={Boolean(errors.consent)} />
        <span>I agree that my details may be used to administer this event and to receive registration messages. I have read the <Link href="/privacy">privacy notice</Link>.</span>
      </label>
      {errors.consent && <small className="field-error">{errors.consent}</small>}

      {message && (
        <p className="adullam-form-message" role="alert">
          {message.includes(SITE.email)
            ? message.split(SITE.email).flatMap((part, index, parts) =>
                index < parts.length - 1
                  ? [part, <a key={index} className="underline underline-offset-2" href={`mailto:${SITE.email}`}>{SITE.email}</a>]
                  : [part],
              )
            : message}
        </p>
      )}

      <button className="button button-gold adullam-submit" type="submit" disabled={pending}>
        {pending ? <><Loader2 className="spin" size={17} aria-hidden="true" /> Submitting registration…</> : <>Complete my registration <ArrowRight size={17} /></>}
      </button>
      <p className="adullam-form-note"><ShieldCheck size={14} aria-hidden="true" /> Secure registration. Duplicate email registrations for the same event are prevented. If email delivery is not yet configured, your reference is still valid.</p>
    </form>
  )
}
