import Link from "next/link"
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Clock3, MapPin, Download, ShieldCheck, Sparkles, Ticket } from "lucide-react"
import { AdullamRegistrationForm } from "@/components/website/adullam-registration"
import { ADULLAM_EVENT, SITE } from "@/lib/site"

const expectations = [
  ["Prevailing prayer", "Twelve uninterrupted hours of prayer, intercession and spiritual warfare."],
  ["Prophetic alignment", "Apostolic instruction and alignment for the season ahead."],
  ["Worship & consecration", "Moments of worship, repentance and fresh consecration to Christ."],
  ["A reformer's commission", "A gathering of reformers called to enforce the will of Heaven on Earth."],
]

export function AdullamEventPage({ qrEnabled }: { qrEnabled: boolean }) {
  return (
    <main className="adullam-page">
      <section className="adullam-hero">
        <div className="adullam-hero-bg" />
        <div className="shell adullam-hero-grid">
          <div className="adullam-hero-copy">
            <Link href="/events" className="event-back light-back"><ArrowLeft size={15} /> All events</Link>
            <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> ADULLAM 2026 · REGISTRATION OPEN</div>
            <h1>ADULLAM<br /><em>12 HOURS PRAYER RETREAT.</em></h1>
            <p className="adullam-theme">PRAY <span>|</span> PRESS <span>|</span> PREVAIL</p>
            <p className="adullam-hero-intro">A night of prevailing prayer, prophetic alignment and holy consecration with Grace Breed International Ministries.</p>
            <div className="adullam-hero-facts">
              <span><CalendarDays size={17} /> {ADULLAM_EVENT.dateLabel}</span>
              <span><Clock3 size={17} /> {ADULLAM_EVENT.timeLabel} (WAT)</span>
              <span><MapPin size={17} /> {ADULLAM_EVENT.address}</span>
            </div>
            <div className="adullam-hero-actions">
              <a href="#register" className="button button-gold">Register for the retreat <ArrowRight size={16} /></a>
              <a href={`mailto:${SITE.email}`} className="button button-glass">Contact the team <ArrowUpRight size={15} /></a>
            </div>
          </div>
          <div className="adullam-poster-wrap">
            <div className="adullam-poster" aria-label="Adullam 12 Hours Prayer Retreat 2026">
              <div className="adullam-poster-top">
                <img src={SITE.logo} alt={SITE.name} />
                <span>{SITE.declaration}</span>
              </div>
              <div className="adullam-poster-main">
                <span className="adullam-poster-identity">{SITE.identity}</span>
                <strong>ADULLAM</strong>
                <span className="adullam-poster-sub">12 HOURS PRAYER RETREAT</span>
                <span className="adullam-poster-theme">PRAY | PRESS | PREVAIL</span>
              </div>
              <div className="adullam-poster-date">
                <div><span>FRI</span><b>11</b><span>DEC</span></div>
                <div><span>2026</span><b>6PM</b><span>— 6AM</span></div>
              </div>
              <div className="adullam-poster-bottom">
                <span>NATIONAL STADIUM, GYMNASIUM</span>
                <span>ABUJA, NIGERIA</span>
              </div>
            </div>
            <p className="adullam-poster-caption">Official event artwork · Grace Breed International Ministries</p>
          </div>
        </div>
      </section>

      <section className="adullam-intro section-pad">
        <div className="shell adullam-intro-grid">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> THE GATHERING</div>
            <h2>Twelve hours.<br /><em>One assignment.</em></h2>
          </div>
          <div className="adullam-intro-copy">
            <p>Adullam is a place of refuge, formation and divine encounter. For twelve hours we will gather to pray, press into God and prevail until His will is established in our lives, families, cities and nation.</p>
            <p>The retreat is part of the December expression of our apostolic and prophetic mandate: <strong>{SITE.tagline}</strong></p>
            <div className="adullam-scripture">
              <span>MATTHEW 6:10</span>
              <blockquote>&ldquo;Thy kingdom come. Thy will be done in earth, as it is in heaven.&rdquo;</blockquote>
            </div>
          </div>
        </div>
      </section>

      <section className="adullam-details section-pad" id="venue">
        <div className="shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> EVENT DETAILS</div>
              <h2>Everything you need <em>to plan.</em></h2>
            </div>
            <span className="event-registration-open"><Sparkles size={15} /> FREE REGISTRATION</span>
          </div>
          <div className="adullam-detail-grid">
            <article><CalendarDays /><span>DATE</span><strong>{ADULLAM_EVENT.dateLabel}</strong><p>Continuing overnight into Saturday, 12 December 2026.</p></article>
            <article><Clock3 /><span>TIME</span><strong>{ADULLAM_EVENT.timeLabel}</strong><p>6:00 PM Friday to 6:00 AM Saturday (West Africa Time).</p></article>
            <article><MapPin /><span>VENUE</span><strong>{ADULLAM_EVENT.venue}</strong><p>{ADULLAM_EVENT.city}, {ADULLAM_EVENT.country}. Please arrive early for accreditation.</p></article>
            <article><Ticket /><span>REGISTRATION</span><strong>Free · Required</strong><p>Each participant receives a unique reference for accreditation.</p></article>
          </div>
        </div>
      </section>

      <section className="adullam-expect section-pad">
        <div className="shell adullam-expect-grid">
          <div>
            <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> WHAT TO EXPECT</div>
            <h2>A night set apart<br />for <em>Heaven's agenda.</em></h2>
            <p>Come with a heart to seek God, a Bible, a notebook and expectant faith. The retreat will flow through guided prayer, worship, the Word and prophetic alignment.</p>
            <div className="adullam-practical">
              <h3>Practical notes</h3>
              <ul>
                <li>Arrive early for accreditation and seating.</li>
                <li>Bring your Bible, notebook and water.</li>
                <li>The venue is the National Stadium Gymnasium, Abuja.</li>
                <li>For accessibility or group attendance, email the ministry in advance.</li>
              </ul>
            </div>
          </div>
          <div className="adullam-expect-cards">
            {expectations.map(([title, copy], index) => (
              <article key={title}>
                <span>0{index + 1}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="adullam-register section-pad" id="register">
        <div className="shell adullam-register-grid">
          <div className="adullam-register-intro">
            <div className="eyebrow"><span className="eyebrow-line" /> RESERVE YOUR PLACE</div>
            <h2>Register for<br /><em>Adullam 2026.</em></h2>
            <p>Complete the form to register. A unique registration reference will be generated immediately. You will receive a confirmation email when email delivery is configured for this deployment.</p>
            <div className="adullam-register-facts">
              <span><CalendarDays size={16} /> {ADULLAM_EVENT.dateLabel}</span>
              <span><Clock3 size={16} /> {ADULLAM_EVENT.timeLabel}</span>
              <span><MapPin size={16} /> {ADULLAM_EVENT.venue}</span>
            </div>
            <div className="adullam-privacy-card">
              <ShieldCheck />
              <div>
                <strong>Your information is protected</strong>
                <p>Registration data is stored in the ministry's secured database. Members of the public cannot view other participants' details. We collect only what is needed to administer the event.</p>
              </div>
            </div>
            {qrEnabled ? (
              <div className="adullam-qr-card">
                <img src="/api/qr/registration" alt="QR code linking to the Adullam registration page" width={180} height={180} />
                <div>
                  <strong>Share the registration link</strong>
                  <p>Scan this QR code to open the official registration page. Download the print-resolution image below.</p>
                  <a className="button button-dark" href="/api/qr/registration?download=1" download><Download size={16} /> Download high-resolution QR</a>
                </div>
              </div>
            ) : null}
          </div>
          <div className="adullam-form-card">
            <span className="adullam-form-kicker">ADULLAM 2026 REGISTRATION</span>
            <h3>Your details</h3>
            <p>Fields marked * are required.</p>
            <AdullamRegistrationForm qrEnabled={qrEnabled} />
          </div>
        </div>
      </section>

      <section className="adullam-contact-band">
        <div className="shell adullam-contact-inner">
          <div>
            <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> QUESTIONS?</div>
            <h2>Let's help you <em>get there.</em></h2>
          </div>
          <div>
            <a href={`mailto:${SITE.email}`}>{SITE.email} <ArrowUpRight size={15} /></a>
            <p>{SITE.address}</p>
          </div>
        </div>
      </section>
    </main>
  )
}
