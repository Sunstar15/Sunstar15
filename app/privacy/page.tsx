import type { Metadata } from "next"
import Link from "next/link"
import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Grace Breed International Ministries collects, uses and protects information submitted through this website.",
  alternates: { canonical: "/privacy" },
}

export default function PrivacyPage() {
  return (
    <main className="legal-page section-pad">
      <div className="shell legal-content">
        <div className="eyebrow"><span className="eyebrow-line" /> YOUR INFORMATION</div>
        <h1 style={{ font: "400 clamp(42px,5vw,64px)/1.02 Georgia,serif", letterSpacing: "-.04em", margin: "22px 0 8px" }}>Privacy <em style={{ color: "var(--blue)" }}>policy.</em></h1>
        <p className="legal-meta">Last updated: 10 December 2026</p>

        <p>
          Grace Breed International Ministries respects your privacy. This policy explains what information we collect through this website,
          why we collect it and how it is handled. It applies to the public website and the Adullam 2026 registration system.
        </p>

        <h2>Information we collect</h2>
        <ul>
          <li><strong>Adullam registration:</strong> full name, email address, phone number, city or location, optional church or ministry, consent confirmation, a generated registration reference and timestamps.</li>
          <li><strong>Contact messages:</strong> name, email address, optional phone number, subject and message content.</li>
          <li><strong>Prayer requests:</strong> name and the prayer request you choose to share. Prayer requests are private by default.</li>
          <li><strong>Testimonies:</strong> name and the testimony you choose to share. Testimonies are reviewed before any public sharing.</li>
          <li><strong>Newsletter subscriptions:</strong> email address and subscription status.</li>
          <li><strong>Technical data:</strong> standard request information needed to operate and secure the site, and aggregate usage analytics.</li>
        </ul>

        <h2>How we use your information</h2>
        <ul>
          <li>To register participants for Adullam 2026 and issue a unique accreditation reference.</li>
          <li>To send event confirmations and practical updates, and to notify the ministry team of new registrations.</li>
          <li>To respond to contact messages and provide prayer support.</li>
          <li>To review testimonies and, only with approval, share them publicly.</li>
          <li>To send ministry updates where you have subscribed.</li>
          <li>To protect the website against spam, abuse and unauthorised access.</li>
        </ul>

        <h2>Storage and service providers</h2>
        <p>
          Form submissions are stored in a Supabase database. Transactional email may be delivered through Resend. Hosting and aggregate analytics may be
          provided by the deployment platform. We do not sell your personal information, and we do not share it publicly except where you have approved
          a testimony for publication.
        </p>
        <p>
          Access to registration and message data is limited to authorised ministry administrators and is protected by database access rules and
          role-based permissions.
        </p>

        <h2>Email</h2>
        <p>
          If you register for Adullam or subscribe to updates, you may receive email from the ministry. Event emails are sent to the address you provide,
          and a notification is sent to the ministry inbox at <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. You can ask to stop receiving updates at
          any time.
        </p>

        <h2>Retention</h2>
        <p>
          Registration records are kept for event administration and accreditation. Contact and prayer records are kept for as long as needed to respond
          and provide pastoral care. Newsletter records are kept until you unsubscribe or ask us to remove them.
        </p>

        <h2>Your choices</h2>
        <p>
          You may ask to access, correct or delete the information you submitted, or withdraw a newsletter subscription, by emailing{" "}
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Please include enough detail for us to identify your record. Some records may need to be
          retained for legitimate event administration or legal reasons.
        </p>

        <h2>Children</h2>
        <p>
          This website is not directed at children under 13. If a child&apos;s information has been submitted, contact the ministry so it can be reviewed
          and removed where appropriate.
        </p>

        <h2>Security</h2>
        <p>
          We use server-side validation, rate limiting, access controls and encrypted connections to protect submitted information. No system can be
          guaranteed completely secure, so please avoid sending sensitive financial or medical details through website forms.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          We may update this policy as the website or ministry activities change. The updated date at the top of this page shows the current version.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy can be sent to <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or through the{" "}
          <Link href="/contact">contact page</Link>. Ministry address: {SITE.address}
        </p>
      </div>
    </main>
  )
}
