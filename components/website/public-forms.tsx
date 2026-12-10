"use client"

import { useState, type FormEvent, type ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Loader2 } from "lucide-react"

type FieldErrors = Record<string, string>
type Status = { type: "success" | "error"; message: string } | null

function usePublicForm(endpoint: string) {
  const [pending, setPending] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<Status>(null)

  async function submit(event: FormEvent<HTMLFormElement>, build: (data: FormData) => Record<string, unknown>) {
    event.preventDefault()
    const form = event.currentTarget
    setPending(true)
    setErrors({})
    setStatus(null)
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(build(new FormData(form))),
      })
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean
        message?: string
        errors?: FieldErrors
      }
      if (!response.ok || !result.ok) {
        setErrors(result.errors ?? {})
        setStatus({ type: "error", message: result.message || "We could not send this right now. Please try again." })
        return
      }
      form.reset()
      setStatus({ type: "success", message: result.message || "Thank you. Your submission has been received." })
    } catch {
      setStatus({ type: "error", message: "Unable to reach the service. Please check your connection and try again." })
    } finally {
      setPending(false)
    }
  }

  return { pending, errors, status, submit }
}

function Honeypot() {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
      <label htmlFor="public-website">Website</label>
      <input id="public-website" name="website" tabIndex={-1} autoComplete="off" />
    </div>
  )
}

function StartedAt({ value }: { value: string }) {
  return <input type="hidden" name="startedAt" value={value} />
}

function Messages({ status }: { status: Status }) {
  if (!status) return null
  return <p className={status.type === "error" ? "form-error" : "form-success"} role={status.type === "error" ? "alert" : "status"}>{status.message}</p>
}

function ErrorText({ message }: { message?: string }) {
  return message ? <small className="field-error">{message}</small> : null
}

function Submit({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button className="button button-dark" type="submit" disabled={pending}>
      {pending ? <><Loader2 className="spin" size={16} /> Sending…</> : <>{children} <ArrowRight size={16} /></>}
    </button>
  )
}

export function ContactForm() {
  const { pending, errors, status, submit } = usePublicForm("/api/contact")
  const [startedAt] = useState(() => String(Date.now()))

  return (
    <form className="application-form" onSubmit={(event) => submit(event, (data) => ({
      fullName: data.get("fullName"),
      email: data.get("email"),
      phone: data.get("phone"),
      subject: data.get("subject"),
      message: data.get("message"),
      website: data.get("website"),
      startedAt,
    }))} noValidate>
      <div className="form-row">
        <label htmlFor="contact-name">Full name<ErrorText message={errors.fullName} /><input id="contact-name" name="fullName" autoComplete="name" maxLength={120} required aria-invalid={Boolean(errors.fullName)} placeholder="Your full name" /></label>
        <label htmlFor="contact-email">Email address<ErrorText message={errors.email} /><input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required aria-invalid={Boolean(errors.email)} placeholder="you@example.com" /></label>
      </div>
      <div className="form-row">
        <label htmlFor="contact-phone">Phone number <span>(optional)</span><ErrorText message={errors.phone} /><input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={25} placeholder="+234 800 000 0000" /></label>
        <label htmlFor="contact-subject">Subject<ErrorText message={errors.subject} /><input id="contact-subject" name="subject" maxLength={160} required aria-invalid={Boolean(errors.subject)} placeholder="How can we help?" /></label>
      </div>
      <label htmlFor="contact-message">Message<ErrorText message={errors.message} /><textarea id="contact-message" name="message" rows={6} maxLength={5000} required aria-invalid={Boolean(errors.message)} placeholder="Write your message here" /></label>
      <label className="agree-check" htmlFor="contact-consent"><input id="contact-consent" name="consent" type="checkbox" required /> <span>I agree that my details may be used to respond to this message. I have read the <Link href="/privacy">privacy notice</Link>.</span></label>
      <Honeypot /><StartedAt value={startedAt} />
      <Messages status={status} />
      <Submit pending={pending}>Send message</Submit>
      <p className="form-note">Your message is delivered to the ministry team and is not published publicly.</p>
    </form>
  )
}

export function PrayerForm() {
  const { pending, errors, status, submit } = usePublicForm("/api/prayer")
  const [startedAt] = useState(() => String(Date.now()))

  return (
    <form className="application-form" onSubmit={(event) => submit(event, (data) => ({
      fullName: data.get("fullName"),
      email: "",
      request: data.get("request"),
      website: data.get("website"),
      startedAt,
    }))} noValidate>
      <label htmlFor="prayer-name">Your name<ErrorText message={errors.fullName} /><input id="prayer-name" name="fullName" autoComplete="name" maxLength={120} required aria-invalid={Boolean(errors.fullName)} placeholder="Your name" /></label>
      <label htmlFor="prayer-request">Prayer request<ErrorText message={errors.request} /><textarea id="prayer-request" name="request" rows={7} maxLength={10000} required aria-invalid={Boolean(errors.request)} placeholder="Share what you would like prayer for" /></label>
      <label className="agree-check" htmlFor="prayer-private"><input id="prayer-private" name="private" type="checkbox" defaultChecked /> <span>Please treat this request as private. It is visible only to authorised ministry prayer staff.</span></label>
      <Honeypot /><StartedAt value={startedAt} />
      <Messages status={status} />
      <Submit pending={pending}>Submit prayer request</Submit>
      <p className="form-note">Prayer requests are private by default and are reviewed by the ministry prayer team.</p>
    </form>
  )
}

export function TestimonyForm() {
  const { pending, errors, status, submit } = usePublicForm("/api/testimony")
  const [startedAt] = useState(() => String(Date.now()))

  return (
    <form className="application-form" onSubmit={(event) => submit(event, (data) => ({
      fullName: data.get("fullName"),
      email: "",
      testimony: data.get("testimony"),
      website: data.get("website"),
      startedAt,
    }))} noValidate>
      <label htmlFor="testimony-name">Your name<ErrorText message={errors.fullName} /><input id="testimony-name" name="fullName" autoComplete="name" maxLength={120} required aria-invalid={Boolean(errors.fullName)} placeholder="Your name" /></label>
      <label htmlFor="testimony-story">Your testimony<ErrorText message={errors.testimony} /><textarea id="testimony-story" name="testimony" rows={8} maxLength={10000} required aria-invalid={Boolean(errors.testimony)} placeholder="Share what God has done" /></label>
      <label className="agree-check" htmlFor="testimony-consent"><input id="testimony-consent" name="consent" type="checkbox" required /> <span>I understand that my testimony will be reviewed before any public sharing, and that publishing requires my permission.</span></label>
      <Honeypot /><StartedAt value={startedAt} />
      <Messages status={status} />
      <Submit pending={pending}>Submit testimony</Submit>
      <p className="form-note">Testimonies are reviewed by an administrator before publication.</p>
    </form>
  )
}
