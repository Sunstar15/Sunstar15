import type { Metadata } from "next"
import { Mail, MapPin, Phone } from "lucide-react"
import { ContactForm } from "@/components/website/public-forms"
import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Contact the Ministry",
  description: "Contact Grace Breed International Ministries in Abuja, Nigeria. Send a message, ask a question or request prayer.",
  alternates: { canonical: "/contact" },
}

export default function Page() {
  return (
    <main>
      <section className="subpage-hero">
        <div className="shell subpage-grid">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> WE&apos;D LOVE TO HEAR FROM YOU</div>
            <h1>Start a<br /><em>conversation.</em></h1>
            <p>Send a message to the ministry team. For registration help, group attendance or accessibility needs for Adullam 2026, use the form below.</p>
          </div>
          <div className="subpage-photo"><img src="/images/pastor-1.jpg" alt="Ministry in session" /></div>
        </div>
      </section>

      <section className="public-form-section section-pad">
        <div className="shell public-form-grid">
          <div className="public-form-card">
            <h2>Send a message</h2>
            <p>Fields marked * are required. Your message is stored securely and delivered to the ministry team.</p>
            <ContactForm />
          </div>
          <div className="public-form-side">
            <article className="public-info-card dark">
              <MapPin />
              <h3>Visit the ministry</h3>
              <p>{SITE.address}</p>
            </article>
            <article className="public-info-card">
              <Mail />
              <h3>Email</h3>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </article>
            <article className="public-info-card">
              <Phone />
              <h3>Adullam registration help</h3>
              <p>Email the ministry with your full name and registration reference. Our team will assist with changes or corrections.</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  )
}
