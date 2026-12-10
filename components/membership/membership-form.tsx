"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

type MembershipFormVariant = "register" | "login"
type AuthError = { code?: string; status?: number }

function authErrorMessage(error: AuthError, registration: boolean) {
  if (error.code === "email_not_confirmed") return "Your email is not confirmed yet. Check your inbox or request another confirmation email below."
  if (error.code === "invalid_credentials") return "Invalid email or password."
  if (error.code === "weak_password") return "Please choose a stronger password."
  if (error.code === "email_address_invalid") return "Please enter a valid email address you can access."
  if (error.code === "email_address_not_authorized") return "The account service cannot send a confirmation email to this address. Please contact the site administrator."
  if (error.status === 429 || error.code?.includes("rate_limit")) return "Too many attempts. Please wait a while and try again."
  return registration ? "Unable to create your account right now. Please try again." : "Unable to sign in right now. Please try again."
}

function confirmationRedirect() {
  return process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`
}

export function MembershipForm({ variant, confirmationError = false }: { variant: MembershipFormVariant; confirmationError?: boolean }) {
  const isRegistration = variant === "register"
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState(confirmationError ? "The link could not open a session. Your email may already be confirmed; try signing in. If needed, request a new confirmation email below." : "")
  const [isError, setIsError] = useState(confirmationError)
  const [pending, setPending] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const password = String(data.get("password") ?? "")
    if (isRegistration && password !== data.get("confirmPassword")) {
      setIsError(true)
      setMessage("The passwords do not match. Please check both fields.")
      return
    }

    setPending(true)
    setMessage("")
    try {
      const supabase = createClient()
      const result = isRegistration
        ? await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              emailRedirectTo: confirmationRedirect(),
              data: { full_name: String(data.get("fullName") ?? "").trim() },
            },
          })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (result.error) {
        setIsError(true)
        setMessage(authErrorMessage(result.error, isRegistration))
      } else if (result.data.session) {
        router.push("/membership/account")
        router.refresh()
      } else {
        setSubmitted(true)
      }
    } catch {
      setIsError(true)
      setMessage("Unable to reach the account service. Please try again.")
    } finally {
      setPending(false)
    }
  }

  async function resendConfirmation() {
    const address = email.trim()
    if (!address || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setIsError(true)
      setMessage("Enter your email address above to request a confirmation email.")
      return
    }
    setPending(true)
    setMessage("")
    try {
      const { error } = await createClient().auth.resend({ type: "signup", email: address, options: { emailRedirectTo: confirmationRedirect() } })
      if (error) {
        setIsError(true)
        setMessage(authErrorMessage(error, true))
      } else {
        setIsError(false)
        setMessage("If this address needs confirmation, a new email has been requested. Check your inbox and spam folder.")
      }
    } catch {
      setIsError(true)
      setMessage("Unable to reach the account service. Please try again.")
    } finally {
      setPending(false)
    }
  }

  if (submitted) return (
    <div className="membership-form" role="status">
      <h3>Check your email</h3>
      <p>If this address can be registered, follow the confirmation link we sent. If you already have an account, try signing in instead.</p>
      <p>Creating an account does not grant membership approval.</p>
      <Link href="/membership/login" className="button button-dark membership-submit">Go to sign in <ArrowRight aria-hidden="true" /></Link>
    </div>
  )

  return (
    <form className="membership-form" onSubmit={handleSubmit}>
      {isRegistration && <label htmlFor="membership-full-name">Full name<input id="membership-full-name" name="fullName" autoComplete="name" maxLength={100} required placeholder="Your full name" /></label>}
      <label htmlFor="membership-email">Email address<input id="membership-email" name="email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" /></label>
      <label htmlFor="membership-password">Password<input id="membership-password" name="password" type="password" autoComplete={isRegistration ? "new-password" : "current-password"} minLength={isRegistration ? 8 : undefined} maxLength={72} required placeholder={isRegistration ? "At least 8 characters" : "Enter your password"} /></label>
      {isRegistration && <>
        <label htmlFor="membership-confirm-password">Confirm password<input id="membership-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} required placeholder="Re-enter your password" /></label>
        <label className="membership-terms" htmlFor="membership-terms"><input id="membership-terms" name="terms" type="checkbox" required /><span>I agree to the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</span></label>
      </>}
      {message && <p className={`membership-form-feedback${isError ? " is-error" : ""}`} role={isError ? "alert" : "status"}>{message}</p>}
      <button className="button button-dark membership-submit" type="submit" disabled={pending}>{pending ? "Please wait…" : isRegistration ? "Create account" : "Sign in"}<ArrowRight aria-hidden="true" /></button>
      {!isRegistration && <button className="membership-text-link" type="button" disabled={pending} onClick={resendConfirmation}>Resend confirmation email</button>}
    </form>
  )
}
