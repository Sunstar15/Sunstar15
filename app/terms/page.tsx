import type { Metadata } from "next"
import Link from "next/link"
import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms for using the Grace Breed International Ministries website and registering for Adullam 2026.",
  alternates: { canonical: "/terms" },
}

export default function TermsPage() {
  return (
    <main className="legal-page section-pad">
      <div className="shell legal-content">
        <div className="eyebrow"><span className="eyebrow-line" /> IMPORTANT INFORMATION</div>
        <h1 style={{ font: "400 clamp(42px,5vw,64px)/1.02 Georgia,serif", letterSpacing: "-.04em", margin: "22px 0 8px" }}>Terms &amp; <em style={{ color: "var(--blue)" }}>conditions.</em></h1>
        <p className="legal-meta">Last updated: 10 December 2026</p>

        <p>
          By using this website you agree to these terms. The website is operated by {SITE.name}, an apostolic and prophetic ministry based in Abuja,
          Nigeria.
        </p>

        <h2>Website content</h2>
        <p>
          We aim to keep event details, times and venues accurate, but information may change. The website is provided for information and registration
          purposes. Ministry teaching and event content should not be treated as professional legal, medical or financial advice.
        </p>

        <h2>Adullam 2026 registration</h2>
        <ul>
          <li>Registration is free but required for accreditation.</li>
          <li>Each participant should register with accurate personal details and a valid email address. Duplicate registrations for the same email address are not accepted.</li>
          <li>Your registration reference is personal to you and should be kept for check-in.</li>
          <li>Registering does not create membership of the ministry or guarantee any particular seating, accommodation or transport.</li>
          <li>The ministry may correct, cancel or close a registration where information is inaccurate, duplicated or misused.</li>
          <li>Event dates, times, venue arrangements and programme may change for operational or safety reasons. Material changes will be communicated using the contact details supplied where possible.</li>
        </ul>

        <h2>Attendance and conduct</h2>
        <p>
          Participants are expected to respect the venue, ministry team, other attendees and the purpose of the gathering. The ministry may refuse or
          withdraw access where a person&apos;s conduct creates a safety, security or serious disruption concern.
        </p>

        <h2>Photography and media</h2>
        <p>
          Ministry gatherings may be photographed or recorded for ministry communications. By attending, you understand that general event footage may be
          used. If you have a specific concern about your image, speak with the media team at the event or contact the ministry afterwards.
        </p>

        <h2>Submissions</h2>
        <p>
          Prayer requests are private by default. Testimonies are reviewed before publication and are only shared with permission. Contact messages and
          registrations must not be used to submit unlawful, abusive, misleading or harmful content. See the <Link href="/privacy">privacy policy</Link>{" "}
          for how information is handled.
        </p>

        <h2>Intellectual property</h2>
        <p>
          Ministry names, logos, artwork, messages and website content belong to {SITE.name} or are used with permission. You may share links to the
          website, but you may not republish ministry content commercially without written permission.
        </p>

        <h2>Availability</h2>
        <p>
          We aim to keep the website available, but access may be interrupted for maintenance, security or technical reasons. Online registration may be
          temporarily unavailable. If registration is unavailable, contact <a href={`mailto:${SITE.email}`}>{SITE.email}</a> for assistance.
        </p>

        <h2>Limitation of liability</h2>
        <p>
          To the extent permitted by law, the ministry is not responsible for indirect losses arising from use of the website or attendance at an event.
          Nothing in these terms excludes rights that cannot lawfully be excluded.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about these terms can be sent to <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or through the{" "}
          <Link href="/contact">contact page</Link>. Ministry address: {SITE.address}
        </p>
      </div>
    </main>
  )
}
