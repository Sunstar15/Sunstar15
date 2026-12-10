import Link from "next/link"
import { ArrowLeft, ArrowRight, Check, CircleHelp, Clock3, LockKeyhole, ShieldCheck, UserRoundCheck } from "lucide-react"
import { MembershipForm } from "@/components/membership/membership-form"

function MembershipFrame({
  eyebrow,
  title,
  accent,
  description,
  children,
}: {
  eyebrow: string
  title: string
  accent: string
  description: string
  children: React.ReactNode
}) {
  return (
    <main className="membership-page">
      <div className="membership-shell">
        <div className="membership-backline">
          <Link href="/" className="membership-back-link"><ArrowLeft aria-hidden="true" /> Back to Grace Breed</Link>
          <span>MEMBERSHIP</span>
        </div>
        <header className="membership-hero">
          <div className="membership-eyebrow"><span />{eyebrow}</div>
          <h1>{title}<br /><em>{accent}</em></h1>
          <p>{description}</p>
        </header>
        {children}
      </div>
    </main>
  )
}

function ApprovalSteps({ currentStep = 1 }: { currentStep?: number }) {
  const steps = ["Application", "Administrator review", "Membership access"]

  return (
    <ol className="approval-steps" aria-label="Membership approval steps">
      {steps.map((step, index) => (
        <li className={index === currentStep ? "is-current" : index < currentStep ? "is-complete" : ""} key={step}>
          <span className="approval-step-marker" aria-hidden="true">{index < currentStep ? <Check /> : `0${index + 1}`}</span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  )
}

export function MembershipRegistrationPage() {
  return (
    <MembershipFrame
      eyebrow="JOIN THE COMMUNITY"
      title="A place to grow,"
      accent="together."
      description="Create your Grace Breed account to sign in. Membership applications and approval are separate from account registration."
    >
      <div className="membership-columns">
        <section className="membership-panel membership-form-panel" aria-labelledby="application-heading">
          <div className="membership-panel-kicker">CREATE AN ACCOUNT</div>
          <h2 id="application-heading">Your account details</h2>
          <p className="membership-panel-intro">Create an account using an email address you can access.</p>
          <MembershipForm variant="register" />
        </section>
        <aside className="membership-side-panel">
          <div className="membership-side-icon"><ShieldCheck aria-hidden="true" /></div>
          <p className="membership-side-kicker">THE REVIEW PROCESS</p>
          <h2>Membership is approved with care.</h2>
          <p>Creating an account does not submit a membership application or grant access. The application and approval process is not connected yet.</p>
          <ApprovalSteps currentStep={0} />
          <Link className="membership-side-link" href="/membership/status">Learn about the approval process <ArrowRight aria-hidden="true" /></Link>
          <div className="membership-side-foot"><LockKeyhole aria-hidden="true" /> Email confirmation helps protect your account.</div>
        </aside>
      </div>
      <p className="membership-switch">Already have an account? <Link href="/membership/login">Sign in</Link></p>
    </MembershipFrame>
  )
}

export function MembershipLoginPage({ confirmationError = false }: { confirmationError?: boolean } = {}) {
  return (
    <MembershipFrame
      eyebrow="MEMBER SIGN IN"
      title="Welcome"
      accent="back."
      description="Sign in to your Grace Breed account. Membership approval is separate from account access."
    >
      <div className="membership-columns membership-login-columns">
        <section className="membership-panel membership-form-panel" aria-labelledby="login-heading">
          <div className="membership-panel-kicker">MEMBER ACCESS</div>
          <h2 id="login-heading">Sign in to your account</h2>
          <p className="membership-panel-intro">Use the email address and password for your account.</p>
          <MembershipForm variant="login" confirmationError={confirmationError} />
          <p className="membership-inline-link"><Link href="/membership/status">Check the approval process <ArrowRight aria-hidden="true" /></Link></p>
        </section>
        <aside className="membership-side-panel membership-login-aside">
          <div className="membership-side-icon"><LockKeyhole aria-hidden="true" /></div>
          <p className="membership-side-kicker">ACCESS IS PROTECTED</p>
          <h2>Approval comes first.</h2>
          <p>Your account is separate from membership approval. Signing in does not grant member-only access.</p>
          <div className="membership-access-rule"><span className="membership-rule-icon"><UserRoundCheck aria-hidden="true" /></span><div><strong>Membership approval</strong><span>The application and administrator review process is not connected yet.</span></div></div>
          <Link className="membership-side-link" href="/membership/register">Create an account <ArrowRight aria-hidden="true" /></Link>
        </aside>
      </div>
    </MembershipFrame>
  )
}

export function MembershipPendingPage() {
  return (
    <MembershipFrame
      eyebrow="APPLICATION REVIEW"
      title="Pending"
      accent="approval."
      description="Membership is not active while an application is pending. Only an authorized administrator can approve an application."
    >
      <section className="membership-panel membership-status-panel" aria-labelledby="pending-heading">
        <div className="membership-status-header">
          <div className="membership-status-symbol"><Clock3 aria-hidden="true" /></div>
          <div><span className="membership-status-tag">PENDING REVIEW</span><h2 id="pending-heading">Awaiting an administrator decision</h2></div>
        </div>
        <p className="membership-status-copy">An application with pending status does not grant membership access. Its status can change only after an authorized administrator reviews it.</p>
        <ApprovalSteps currentStep={1} />
        <div className="membership-status-foot"><LockKeyhole aria-hidden="true" /><span>This is a status-screen preview, not a live application record. No application has been submitted from this page.</span></div>
      </section>
      <div className="membership-status-actions">
        <Link className="button button-dark" href="/membership/status">View status details <ArrowRight aria-hidden="true" /></Link>
        <Link className="membership-text-link" href="/membership/login">Return to member sign in</Link>
      </div>
    </MembershipFrame>
  )
}

export function MembershipStatusPage() {
  return (
    <MembershipFrame
      eyebrow="MEMBERSHIP STATUS"
      title="Your status,"
      accent="clearly."
      description="Membership applications remain pending until an authorized administrator approves them. Approval is never automatic."
    >
      <div className="membership-status-layout">
        <section className="membership-panel membership-status-panel" aria-labelledby="status-heading">
          <div className="membership-panel-kicker">CURRENT STATE · PREVIEW</div>
          <div className="membership-status-header">
            <div className="membership-status-symbol"><Clock3 aria-hidden="true" /></div>
            <div><span className="membership-status-tag">PENDING</span><h2 id="status-heading">Awaiting administrator review</h2></div>
          </div>
          <p className="membership-status-copy">The pending state keeps membership access closed. An administrator must review and explicitly approve an application before access can be granted.</p>
          <ApprovalSteps currentStep={1} />
        </section>
        <aside className="membership-help-card">
          <CircleHelp aria-hidden="true" />
          <h2>About this preview</h2>
          <p>This screen is not connected to an account or application record. It does not check or reveal anyone&apos;s membership information.</p>
          <Link href="/membership/login">Go to member sign in <ArrowRight aria-hidden="true" /></Link>
        </aside>
      </div>
    </MembershipFrame>
  )
}

export function MembershipDashboardPage() {
  return (
    <MembershipFrame
      eyebrow="MEMBER AREA"
      title="Member"
      accent="dashboard."
      description="A preview of the member area, designed to keep approval status visible and member access protected."
    >
      <div className="membership-dashboard-banner">
        <div className="membership-dashboard-banner-icon"><LockKeyhole aria-hidden="true" /></div>
        <div><strong>No active member session</strong><p>Authentication and membership data are not connected. This page displays no personal account information.</p></div>
        <Link className="membership-dashboard-signin" href="/membership/login">Member sign in <ArrowRight aria-hidden="true" /></Link>
      </div>
      <section className="membership-dashboard-overview" aria-labelledby="dashboard-overview-heading">
        <div className="membership-dashboard-section-heading"><div><span className="membership-panel-kicker">OVERVIEW</span><h2 id="dashboard-overview-heading">Membership at a glance</h2></div><span className="membership-data-label">PREVIEW DATA ONLY</span></div>
        <div className="membership-dashboard-cards">
          <article className="membership-dashboard-card membership-dashboard-status-card"><span>APPLICATION STATUS</span><strong><span className="membership-status-dot" />Pending approval</strong><p>Access remains unavailable until an authorized administrator approves.</p></article>
          <article className="membership-dashboard-card"><span>MEMBER PROFILE</span><strong>Not connected</strong><p>Profile details will appear after secure sign-in is implemented.</p></article>
          <article className="membership-dashboard-card"><span>MEMBERSHIP RECORD</span><strong>Not available</strong><p>No application or member records are loaded in this preview.</p></article>
        </div>
      </section>
      <section className="membership-dashboard-lower" aria-label="Dashboard tools">
        <article className="membership-dashboard-panel"><div><ShieldCheck aria-hidden="true" /><h2>Approval before access</h2></div><p>Pending applications cannot access member-only areas. Approval must be recorded by an authorized administrator.</p><Link href="/membership/status">Review the status flow <ArrowRight aria-hidden="true" /></Link></article>
        <article className="membership-dashboard-panel"><div><UserRoundCheck aria-hidden="true" /><h2>Profile settings</h2></div><p>Profile management will be available after the member account and data services are connected.</p><Link href="/membership/profile">Preview profile settings <ArrowRight aria-hidden="true" /></Link></article>
      </section>
      <p className="membership-preview-note" role="note">This dashboard is a UI preview only. It does not authenticate users, load member data, or grant access.</p>
    </MembershipFrame>
  )
}

export function MembershipProfilePage() {
  return (
    <MembershipFrame
      eyebrow="MEMBER PROFILE"
      title="Your profile"
      accent="starts here."
      description="Profile details are shown only after a secure member session is available."
    >
      <section className="membership-panel membership-profile-panel" aria-labelledby="profile-heading">
        <div className="membership-side-icon"><UserRoundCheck aria-hidden="true" /></div>
        <div><span className="membership-panel-kicker">PROFILE PREVIEW</span><h2 id="profile-heading">No account is connected</h2><p>There is no member session or stored profile in this preview. Personal information is not displayed or saved.</p><Link className="button button-dark" href="/membership/login">Go to member sign in <ArrowRight aria-hidden="true" /></Link></div>
      </section>
    </MembershipFrame>
  )
}
