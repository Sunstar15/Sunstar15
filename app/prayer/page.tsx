import type { Metadata } from "next"
import { LockKeyhole } from "lucide-react"
import { PrayerForm } from "@/components/website/public-forms"

export const metadata: Metadata = {
  title: "Prayer Request",
  description: "Share a private prayer request with the Grace Breed International Ministries prayer team.",
  alternates: { canonical: "/prayer" },
}

export default function Page() {
  return (
    <main>
      <section className="subpage-hero">
        <div className="shell subpage-grid">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> WE&apos;RE HERE WITH YOU</div>
            <h1>How can we<br /><em>pray for you?</em></h1>
            <p>Prayer is the engine of this ministry. Share your request and our prayer team will stand with you. Your request is private by default.</p>
          </div>
          <div className="subpage-photo"><img src="/images/members.jpg" alt="Believers gathered in prayer" /></div>
        </div>
      </section>
      <section className="public-form-section section-pad">
        <div className="shell public-form-grid">
          <div className="public-form-card">
            <h2>Share a prayer request</h2>
            <p>Please do not include sensitive financial or medical details that you do not wish to share with the prayer team.</p>
            <PrayerForm />
          </div>
          <div className="public-form-side">
            <article className="public-info-card dark">
              <LockKeyhole />
              <h3>Private by default</h3>
              <p>Prayer requests are visible only to authorised ministry prayer staff. They are not shown publicly or to other website visitors.</p>
            </article>
            <article className="public-info-card">
              <h3>Need urgent pastoral support?</h3>
              <p>Email <a href="mailto:gracebreedinternational@gmail.com">gracebreedinternational@gmail.com</a> with your name and a brief note, and the ministry team will respond as soon as possible.</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  )
}
