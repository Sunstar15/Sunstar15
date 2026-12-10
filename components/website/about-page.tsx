import Link from "next/link"
import { ArrowRight, ArrowUpRight, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react"
import { ADULLAM_EVENT, GOVERNING_CONVICTIONS, MINISTRY_EXPRESSIONS, SITE } from "@/lib/site"

export function AboutPage() {
  return (
    <main>
      <section className="subpage-hero">
        <div className="shell subpage-grid">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> GET TO KNOW US</div>
            <h1>An apostolic mandate.<br /><em>A house of prayer.</em></h1>
            <p>{SITE.whoWeAre} We are committed to seeing the will of Heaven enforced on earth through prevailing prayer, apostolic alignment and a generation of reformers.</p>
            <Link href={ADULLAM_EVENT.path} className="button button-dark">Register for Adullam <ArrowRight size={16} /></Link>
          </div>
          <div className="subpage-photo"><img src="/images/choir-2.jpg" alt="Worship and prayer at a Grace Breed International Ministries gathering" /></div>
        </div>
      </section>

      <section className="foundation-mandate section-pad" id="mandate">
        <div className="shell foundation-mandate-inner">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> OUR MANDATE</div>
            <h2>{SITE.coreMandate.split(" ").slice(0, 3).join(" ")}<br /><em>{SITE.coreMandate.split(" ").slice(3).join(" ")}</em></h2>
          </div>
          <div>
            <p><strong>{SITE.tagline}</strong></p>
            <p>{SITE.mission}</p>
            <p>{SITE.motto}</p>
          </div>
        </div>
      </section>

      <section className="content-panels section-pad">
        <div className="shell">
          <div className="eyebrow"><span className="eyebrow-line" /> OUR FOUNDATION</div>
          <div className="panel-grid">
            <article className="info-panel"><span>01</span><h2>Our vision</h2><p>To see the will of Heaven enforced on earth through a generation of praying reformers who carry the Kingdom, power and glory of Jesus Christ into every sphere of life.</p></article>
            <article className="info-panel"><span>02</span><h2>Our mission</h2><p>{SITE.mission}</p></article>
            <article className="info-panel"><span>03</span><h2>Our declaration</h2><p>{SITE.declaration}. We are an apostolic and prophetic mandate, called to pray, align and reform.</p></article>
            <article className="info-panel"><span>04</span><h2>Our posture</h2><p>Prevailing prayer, scriptural alignment, prophetic discernment, accountable leadership and practical Kingdom impact.</p></article>
            <article className="info-panel"><span>05</span><h2>Our motto</h2><p>{SITE.motto}</p></article>
            <article className="info-panel"><span>06</span><h2>Our home</h2><p>{SITE.address}</p></article>
          </div>
        </div>
      </section>

      <section className="programs-section section-pad" id="expressions">
        <div className="shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> SEVEN EXPRESSIONS</div>
              <h2>One mandate.<br /><em>Seven expressions.</em></h2>
            </div>
            <Link href="/programs" className="text-link">Explore programmes <ArrowRight size={15} /></Link>
          </div>
          <div className="about-expression-grid">
            {MINISTRY_EXPRESSIONS.map((expression) => (
              <article className="about-expression" key={expression.slug}>
                <span className="program-number">{expression.number}</span>
                <h3>{expression.name}</h3>
                <p>{expression.summary}</p>
                <span className="expression-schedule">{expression.schedule}</span>
                <Link className="events-rhythm-link" href={`/programs/${expression.slug}`}>Explore <ArrowUpRight size={14} /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="founder-section" id="convictions">
        <div className="shell">
          <div className="section-heading" style={{ marginBottom: 34 }}>
            <div>
              <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> WHAT GUIDES US</div>
              <h2 style={{ color: "#fff" }}>Governing <em>convictions.</em></h2>
            </div>
          </div>
          <div className="conviction-grid">
            {GOVERNING_CONVICTIONS.map((conviction, index) => (
              <article className="conviction-card" key={conviction.title}>
                <span>0{index + 1} · {conviction.reference}</span>
                <h3>{conviction.title}</h3>
                <blockquote>&ldquo;{conviction.text}&rdquo;</blockquote>
                <p>{conviction.application}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="content-panels section-pad" id="leadership">
        <div className="shell">
          <div className="eyebrow"><span className="eyebrow-line" /> LEADERSHIP</div>
          <h2 style={{ font: "400 clamp(36px,4vw,52px)/1.05 Georgia,serif", margin: "22px 0" }}>A voice for this <em style={{ color: "var(--blue)" }}>season.</em></h2>
          <div className="founder-mini">
            <img src="/images/pastor-1.jpg" alt="Apostle Abiodun Adeniran ministering" />
            <div>
              <span className="card-category">FOUNDER PROFILE</span>
              <h2>Apostle Abiodun Adeniran</h2>
              <p>Revivalist · Apostolic &amp; Prophetic Voice</p>
              <p>{SITE.tagline}</p>
            </div>
          </div>
          <div className="contact-detail-grid">
            <article className="contact-detail"><ShieldCheck /><span>DOCTRINE</span><strong>Scripture, prayer and apostolic alignment</strong></article>
            <article className="contact-detail"><HeartHandshake /><span>PASTORAL CARE</span><strong>Prayer support and community care</strong></article>
            <article className="contact-detail"><Sparkles /><span>MANDATE</span><strong>{SITE.coreMandate}</strong></article>
          </div>
        </div>
      </section>

      <section className="events-contact-band section-pad">
        <div className="shell events-contact-inner">
          <div>
            <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> GATHER WITH US</div>
            <h2>Adullam 2026.<br /><em>Pray. Press. Prevail.</em></h2>
            <p>Join us for twelve hours of prevailing prayer and consecration at the National Stadium Gymnasium, Abuja.</p>
          </div>
          <Link href={ADULLAM_EVENT.path} className="button button-gold">Register for Adullam <ArrowRight size={16} /></Link>
        </div>
      </section>
    </main>
  )
}
