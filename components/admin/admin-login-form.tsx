'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function AdminLoginForm() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      const result = await createClient().auth.signInWithPassword({ email: String(form.get('email') ?? '').trim(), password: String(form.get('password') ?? '') })
      if (result.error) {
        setError(result.error.code === 'email_not_confirmed' ? 'Please confirm your email before signing in.' : result.error.status === 429 ? 'Too many attempts. Please wait and try again.' : result.error.code === 'invalid_credentials' ? 'Invalid email or password.' : 'Unable to sign in right now. Please try again.')
      } else { router.replace('/admin'); router.refresh(); return }
    } catch { setError('Unable to reach the account service. Please try again.') }
    setPending(false)
  }
  return <form onSubmit={submit} className="flex flex-col gap-5"><label className="flex flex-col gap-2 text-sm font-semibold" htmlFor="admin-email">Email address<input id="admin-email" name="email" type="email" autoComplete="username" required maxLength={254} className="min-h-12 rounded-md border border-border bg-background px-4 text-base text-foreground" /></label><label className="flex flex-col gap-2 text-sm font-semibold" htmlFor="admin-password">Password<input id="admin-password" name="password" type="password" autoComplete="current-password" required maxLength={72} className="min-h-12 rounded-md border border-border bg-background px-4 text-base text-foreground" /></label>{error && <p role="alert" className="text-sm text-foreground">{error}</p>}<button disabled={pending} className="min-h-12 rounded-md bg-primary px-5 font-semibold text-primary-foreground disabled:opacity-60">{pending ? 'Signing in…' : 'Sign in to administration'}</button><p className="text-sm leading-relaxed text-muted-foreground">Password recovery for administration is not yet available. Contact a super administrator for assistance.</p></form>
}
