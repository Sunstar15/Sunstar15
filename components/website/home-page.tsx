import Link from "next/link"
import { NewsletterForm } from "@/components/website/newsletter-form"
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Clock3, Heart, MapPin, Play, ShieldCheck, Sparkles } from "lucide-react"
import { ADULLAM_EVENT, MINISTRY_EXPRESSIONS, SITE } from "@/lib/site"

const convictions = [
  ["The will of Heaven is enforced through prayer", "Matthew 6:10", "We pray Heaven's agenda into families, cities and nations until God's will is established."],
  ["God answers when we call", "Jeremiah 33:3", "Prevailing prayer is not empty religion. We call on a God who answers and reveals hidden things."],
  ["The Spirit gives divine intelligence", "Job 32:8", "The inspiration of the Almighty gives understanding for every season and decision."],
]

export function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="hero-image" role="img" aria-label="Grace Breed International worship gathering" />
        <div className="hero-shade" />
        <div className="hero-content shell">
          <div className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> APOSTOLIC &amp; PROPHETIC MANDATE · ABUJA, NIGERIA</div>
          <h1>Birthing reformers.<br /><em>Through prevailing prayer.</em></h1>
          <p className="hero-copy">{SITE.coreMandate} A ministry of prayer, apostolic alignment and Kingdom impact.</p>
          <div className="hero-actions">
            <Link className="button button-gold" href={ADULLAM_EVENT.path}>Register for Adullam <ArrowRight size={17} /></Link>
            <Link className="button button-glass" href="/about#mandate">Explore our mandate <ArrowUpRight size={16} /></Link>
          </div>
        </div>
        <a className="hero-watch" href={SITE.youtube} target="_blank" rel="noreferrer">
          <span className="play-ring"><Play size={15} fill="currentColor" /></span>
          <span><b>WATCH A MESSAGE</b><small>Continue on YouTube</small></span>
          <ArrowUpRight size={16} />
        </a>
        <a className="scroll-cue" href="#welcome"><ArrowDown size={14} /> SCROLL TO EXPLORE</a>
      </section>

      <section className="intro-section section-pad" id="welcome">
        <div className="shell intro-grid">
          <div className="intro-left">
            <div className="eyebrow"><span className="eyebrow-line" /> WHO WE ARE</div>
            <h2>A house of prayer.<br /><em>A mandate for nations.</em></h2>
            <p className="body-copy">{SITE.whoWeAre} We exist to see the will of Heaven enforced on earth through a generation of praying reformers.</p>
            <Link className="text-link" href="/about">Discover who we are <ArrowRight size={16} /></Link>
          </div>
          <div className="intro-visual">
            <img src="/images/members.jpg" alt="Grace Breed International Ministries congregation gathered in worship" />
            <div className="image-caption"><span>{SITE.name.toUpperCase()}</span><span>{SITE.declaration}</span></div>
          </div>
          <div className="intro-note">
            <span className="note-star">✳</span>
            <p>{SITE.tagline}</p>
            <Link href="/about#mandate">Our mandate <ArrowUpRight size={14} /></Link>
          </div>
        </div>
      </section>

      <section className="founder-section">
        <div className="shell founder-grid">
          <div className="founder-photo">
            <img src="/images/pastor-1.jpg" alt="Apostolic and prophetic ministry in session" />
            <span className="photo-tag">APOSTOLIC &amp; PROPHETIC</span>
          </div>
          <div className="founder-copy">
            <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> OUR MANDATE</div>
            <h2>{SITE.coreMandate.split(" ").slice(0, 3).join(" ")}<br /><em>{SITE.coreMandate.split(" ").slice(3).join(" ")}</em></h2>
            <p>We are called to <strong>birth reformers through prevailing prayer and apostolic alignment</strong> — raising believers who demonstrate the Kingdom, power and glory of Jesus Christ in every sphere of life.</p>
            <div className="founder-name">FOUNDER <span>Apostle Abiodun Adeniran</span></div>
            <Link href="/about#leadership" className="text-link light-link">Meet the leadership <ArrowUpRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="programs-section section-pad">
        <div className="shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> SEVEN MINISTRY EXPRESSIONS</div>
              <h2>One mandate.<br /><em>Seven expressions.</em></h2>
              <p className="heading-sub">The gatherings and rhythms through which we pursue prevailing prayer and apostolic alignment.</p>
            </div>
            <Link href="/programs" className="text-link">Explore programmes <ArrowRight size={16} /></Link>
          </div>
          <div className="program-card-grid">
            {MINISTRY_EXPRESSIONS.map((expression) => (
              <Link className="signature-program-card" href={`/programs/${expression.slug}`} key={expression.slug}>
                <div className="signature-program-image">
                  <img src={expression.image} alt={`${expression.name} gathering`} />
                  <span className="program-number">{expression.number}</span>
                  <span className="program-image-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
                  <span className="program-image-shade" />
                  <span className="program-card-caption">{expression.accent}</span>
                </div>
                <div className="signature-program-copy">
                  <span className="program-card-kicker">{expression.schedule}</span>
                  <h3>{expression.name}</h3>
                  <span className="program-card-link">{expression.registration ? "Register now" : "Explore programme"} <ArrowRight size={14} /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="featured-public-event section-pad" id="adullam">
        <div className="shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> NEXT GATHERING</div>
              <h2>Adullam 2026.<br /><em>Pray. Press. Prevail.</em></h2>
            </div>
            <span className="event-registration-open"><Sparkles size={15} /> REGISTRATION OPEN</span>
          </div>
          <div className="featured-event-layout">
            <div className="featured-event-poster" role="img" aria-label="Adullam 12 Hours Prayer Retreat 2026 poster">
              <span className="poster-kicker">{SITE.name.toUpperCase()}</span>
              <strong>ADULLAM</strong>
              <em>12 HOURS PRAYER RETREAT</em>
              <span className="poster-theme">PRAY | PRESS | PREVAIL</span>
              <div className="poster-date"><span>FRIDAY</span><b>11</b><span>DECEMBER 2026</span></div>
              <span className="poster-venue">NATIONAL STADIUM, GYMNASIUM · ABUJA</span>
              <span className="poster-time">6:00 PM — 6:00 AM</span>
            </div>
            <div className="featured-event-copy">
              <div className="eyebrow"><span className="eyebrow-line" /> 12 HOURS OF PRAYER</div>
              <h3>{ADULLAM_EVENT.title}</h3>
              <p className="featured-event-theme">{ADULLAM_EVENT.theme}</p>
              <p>{ADULLAM_EVENT.description}</p>
              <ul className="event-fact-list">
                <li><CalendarDays size={18} /><div><span>Date</span><strong>{ADULLAM_EVENT.dateLabel}</strong></div></li>
                <li><Clock3 size={18} /><div><span>Time</span><strong>{ADULLAM_EVENT.timeLabel} (WAT)</strong><small>{ADULLAM_EVENT.overnightLabel}</small></div></li>
                <li><MapPin size={18} /><div><span>Venue</span><strong>{ADULLAM_EVENT.venue}</strong><small>{ADULLAM_EVENT.city}, {ADULLAM_EVENT.country}</small></div></li>
              </ul>
              <div className="featured-event-actions">
                <Link href={ADULLAM_EVENT.path} className="button button-dark">Register for Adullam <ArrowRight size={16} /></Link>
                <Link href={`${ADULLAM_EVENT.path}#venue`} className="text-link">Plan your visit <ArrowUpRight size={15} /></Link>
              </div>
              <p className="featured-event-note"><ShieldCheck size={13} /> Free registration. Each participant receives a unique reference for accreditation.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="message-section section-pad">
        <div className="shell">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> WATCH · LISTEN · GROW</div><h2>Words for the <em>journey.</em></h2></div>
            <Link href="/messages" className="text-link">Explore all messages <ArrowRight size={16} /></Link>
          </div>
          <div className="message-feature">
            <div className="video-frame">
              <iframe src="https://www.youtube-nocookie.com/embed/z7y-nwpOQD4" title="Grace Breed International featured message on YouTube" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
              <a className="video-corner" href={SITE.youtube} target="_blank" rel="noreferrer">OPEN ON YOUTUBE <ArrowUpRight size={13} /></a>
            </div>
            <div className="message-details">
              <span className="message-label">FEATURED MESSAGE <span className="gold-dot" /></span>
              <h3>Watch the latest<br />from Grace Breed</h3>
              <p>Watch the supplied Grace Breed International message and explore more teachings on the channel.</p>
              <a href={SITE.youtube} target="_blank" rel="noreferrer" className="button button-dark">Watch on YouTube <ArrowUpRight size={15} /></a>
              <a className="channel-link" href={SITE.youtube} target="_blank" rel="noreferrer">Visit the channel <ArrowRight size={14} /></a>
            </div>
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
            <Link href="/about#convictions" className="text-link light-link">All convictions <ArrowRight size={15} /></Link>
          </div>
          <div className="conviction-grid">
            {convictions.map(([title, reference, copy], index) => (
              <article className="conviction-card" key={title}>
                <span>0{index + 1} · {reference}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="gather-section">
        <div className="gather-image" />
        <div className="gather-content">
          <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> COME AS YOU ARE</div>
          <h2>There&apos;s room<br />for <em>you here.</em></h2>
          <p>Connect, grow, participate and journey together with believers through Grace Breed International Ministries.</p>
          <Link className="button button-gold" href="/membership/register">Be part of the community <ArrowRight size={16} /></Link>
          <span className="gather-mark">GBI&nbsp; / &nbsp;{SITE.declaration}</span>
        </div>
      </section>

      <section className="testimony-section">
        <div className="shell testimony-inner">
          <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> STORIES OF GRACE</div>
          <h2>Every story matters.<br /><em>Yours included.</em></h2>
          <p>We look forward to sharing approved testimonies from the Grace Breed community.</p>
          <Link className="button button-outline-light" href="/testimony">Share your testimony <ArrowUpRight size={16} /></Link>
          <div className="testimony-mark"><Heart size={18} /><span>SHARED WITH PERMISSION</span></div>
        </div>
      </section>

      <section className="newsletter-section section-pad">
        <div className="shell newsletter-inner">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> STAY CONNECTED</div>
            <h2>A little encouragement<br />for your <em>inbox.</em></h2>
          </div>
          <div className="newsletter-form">
            <label htmlFor="newsletter-email">Your email address</label>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </main>
  )
}
