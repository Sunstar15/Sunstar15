"use client"

import { useState, type FormEvent } from "react"
import { ArrowRight } from "lucide-react"

export function NewsletterForm() {
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setPending(true)
    setStatus(null)
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), website: data.get("website") }),
      })
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string }
      if (!response.ok || !result.ok) {
        setStatus({ type: "error", message: result.message || "We could not add your address. Please try again." })
        return
      }
      form.reset()
      setStatus({ type: "success", message: result.message || "Thank you. You are subscribed to ministry updates." })
    } catch {
      setStatus({ type: "error", message: "Unable to reach the subscription service. Please try again." })
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <input id="newsletter-email" name="email" type="email" placeholder="you@example.com" aria-label="Your email address" autoComplete="email" maxLength={254} required />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
        <button type="submit" aria-label="Subscribe to ministry updates" disabled={pending}>
          <ArrowRight size={19} />
        </button>
      </form>
      {status && (
        <p className={status.type === "error" ? "form-error" : "form-success"} role={status.type === "error" ? "alert" : "status"}>
          {status.message}
        </p>
      )}
      <p>Ministry updates only. Your address is never shared publicly.</p>
    </>
  )
}
