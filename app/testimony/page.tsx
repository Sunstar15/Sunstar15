import type { Metadata } from "next"
import { ShieldCheck } from "lucide-react"
import { TestimonyForm } from "@/components/website/public-forms"

export const metadata: Metadata = {
  title: "Share a Testimony",
  description: "Share a testimony of God's grace with Grace Breed International Ministries. Testimonies are reviewed before publication.",
  alternates: { canonical: "/testimony" },
}

export default function Page() {
  return (
    <main>
      <section className="subpage-hero">
        <div className="shell subpage-grid">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> SHARE YOUR STORY</div>
            <h1>A story of<br /><em>grace.</em></h1>
            <p>Every testimony matters. Share what God has done, and our team will review it before any public sharing.</p>
          </div>
          <div className="subpage-photo"><img src="/images/choir-1.jpg" alt="Worship gathering" /></div>
        </div>
      </section>
      <section className="public-form-section section-pad">
        <div className="shell public-form-grid">
          <div className="public-form-card">
            <h2>Submit your testimony</h2>
            <p>Testimonies are reviewed by an administrator. Publication requires approval and your permission.</p>
            <TestimonyForm />
          </div>
          <div className="public-form-side">
            <article className="public-info-card dark">
              <ShieldCheck />
              <h3>Reviewed with care</h3>
              <p>Your testimony is not published automatically. An administrator reviews every submission before anything is shared publicly.</p>
            </article>
            <article className="public-info-card">
              <h3>What to include</h3>
              <p>Tell us what happened, how God helped you and what you would like others to know. You may ask us to keep your name private.</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  )
}
