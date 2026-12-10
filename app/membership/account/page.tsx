import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft, LockKeyhole } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/env"
import { SignOutButton } from "@/components/membership/sign-out-button"

export const metadata = { title: "Your account" }
export const dynamic = "force-dynamic"

export default async function AccountPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="membership-page">
        <div className="membership-shell">
          <div className="membership-backline"><Link href="/" className="membership-back-link"><ArrowLeft aria-hidden="true" /> Back to Grace Breed</Link><span>ACCOUNT</span></div>
          <header className="membership-hero"><div className="membership-eyebrow"><span />YOUR ACCOUNT</div><h1>Account services<br /><em>coming online.</em></h1><p>Supabase authentication is not configured for this deployment yet. Please use the ministry contact page for assistance.</p></header>
          <section className="membership-panel membership-status-panel"><div className="membership-status-header"><div className="membership-status-symbol"><LockKeyhole aria-hidden="true" /></div><div><span className="membership-status-tag">NOT CONFIGURED</span><h2>Account access unavailable</h2></div></div><p className="membership-status-copy">Set the Supabase environment variables to enable member sign-in and accounts.</p><Link className="button button-dark" href="/contact">Contact the ministry</Link></section>
        </div>
      </main>
    )
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/membership/login")

  return (
    <main className="membership-page">
      <div className="membership-shell">
        <div className="membership-backline"><Link href="/" className="membership-back-link"><ArrowLeft aria-hidden="true" /> Back to Grace Breed</Link><span>ACCOUNT</span></div>
        <header className="membership-hero"><div className="membership-eyebrow"><span />YOUR ACCOUNT</div><h1>Welcome <em>back.</em></h1><p>You are signed in to your Grace Breed account.</p></header>
        <section className="membership-panel membership-status-panel" aria-labelledby="account-heading">
          <div className="membership-status-header"><div className="membership-status-symbol"><LockKeyhole aria-hidden="true" /></div><div><span className="membership-status-tag">SIGNED IN</span><h2 id="account-heading">Account details</h2></div></div>
          <p className="membership-status-copy">Email: {user.email}</p>
          <p className="membership-status-copy">Account sign-in does not grant membership approval or access to member-only content. Membership applications are reviewed by an administrator.</p>
          <SignOutButton />
        </section>
      </div>
    </main>
  )
}
