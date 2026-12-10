"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export function SignOutButton() {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  async function signOut() {
    setPending(true)
    setError("")
    try {
      const { error: signOutError } = await createClient().auth.signOut()
      if (signOutError) throw signOutError
      router.replace("/membership/login")
      router.refresh()
    } catch {
      setError("Unable to sign out. Please try again.")
      setPending(false)
    }
  }

  return <div className="membership-form">{error && <p role="alert" className="membership-form-feedback is-error">{error}</p>}<button type="button" className="button button-dark" disabled={pending} onClick={signOut}>{pending ? "Signing out…" : "Sign out"}</button></div>
}
