import Link from "next/link"
import { ArrowRight, ArrowUpRight, CalendarDays, Clock3, MapPin, Sparkles } from "lucide-react"
import { ADULLAM_EVENT, MINISTRY_EXPRESSIONS, SITE } from "@/lib/site"

export type PublicEventSummary = {
  slug: string
  title: string
  start_date: string
  end_date: string
  venue_name: string | null
  venue_address: string | null
  short_description: string | null
  category: string | null
  featured_image: string | null
}

function formatEventDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })
}

export function EventsPage({ upcoming = [] }: { upcoming?: PublicEventSummary[] }) {
  return (
    <main>
      <section className="events-hero">
        <div className="shell events-hero-grid">
          <div className="events-hero-copy">
            <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> GATHER WITH US</div>
            <h1>Gather. Pray.<br /><em>Prevail.</em></h1>
            <p>Our gatherings are altars of prayer, encounter and apostolic alignment. Find the next opportunity to gather with Grace Breed International Ministries.</p>
            <a className="upcoming-hero-link" href="#featured-event">SEE THE NEXT GATHERING <ArrowRight size={15} /></a>
          </div>
          <div className="events-hero-card">
            <span className="events-hero-card-label">NEXT GATHERING</span>
            <strong>{ADULLAM_EVENT.title}</strong>
            <span>{ADULLAM_EVENT.theme}</span>
            <div><CalendarDays size={17} /> {ADULLAM_EVENT.dateLabel}</div>
            <div><Clock3 size={17} /> {ADULLAM_EVENT.timeLabel}</div>
            <div><MapPin size={17} /> {ADULLAM_EVENT.address}</div>
            <Link href={ADULLAM_EVENT.path} className="button button-gold">Register now <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="featured-public-event section-pad" id="featured-event">
        <div className="shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> UPCOMING EVENT</div>
              <h2>Adullam 2026.<br /><em>Pray. Press. Prevail.</em></h2>
            </div>
            <span className="event-registration-open"><Sparkles size={15} /> REGISTRATION OPEN</span>
          </div>
          <div className="featured-event-layout">
            <div className="featured-event-poster" role="img" aria-label="Adullam 12 Hours Prayer Retreat 2026 poster">
              <span className="poster-kicker">GRACE BREED INTERNATIONAL MINISTRIES</span>
              <strong>ADULLAM</strong>
              <em>12 HOURS PRAYER RETREAT</em>
              <span className="poster-theme">PRAY | PRESS | PREVAIL</span>
              <div className="poster-date">
                <span>FRIDAY</span>
                <b>11</b>
                <span>DECEMBER 2026</span>
              </div>
              <span className="poster-venue">NATIONAL STADIUM, GYMNASIUM · ABUJA</span>
              <span className="poster-time">6:00 PM — 6:00 AM</span>
            </div>
            <div className="featured-event-copy">
              <div className="eyebrow"><span className="eyebrow-line" /> 12 HOURS OF PRAYER</div>
              <h3>ADULLAM 12 HOURS PRAYER RETREAT</h3>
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
              <p className="featured-event-note">Registration is required and free. A unique registration reference will be issued for accreditation.</p>
            </div>
          </div>
        </div>
      </section>

      {upcoming.length > 0 && (
        <section className="events-rhythm section-pad" id="upcoming-events">
          <div className="shell">
            <div className="section-heading">
              <div>
                <div className="eyebrow"><span className="eyebrow-line" /> ALSO UPCOMING</div>
                <h2>More gatherings <em>to plan for.</em></h2>
                <p className="heading-sub">Additional published gatherings from the ministry calendar.</p>
              </div>
            </div>
            <div className="events-rhythm-grid">
              {upcoming.map((event) => (
                <Link className="events-rhythm-card" href={`/events/${event.slug}`} key={event.slug}>
                  <span className="program-number">{event.category || "GATHERING"}</span>
                  <h3>{event.title}</h3>
                  <p>{event.short_description || "Join Grace Breed International Ministries for this gathering."}</p>
                  <span className="events-rhythm-schedule">
                    {formatEventDate(event.start_date)}
                    {event.venue_name ? ` · ${event.venue_name}` : ""}
                  </span>
                  <span className="events-rhythm-link">View details <ArrowUpRight size={15} /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="events-rhythm section-pad">
        <div className="shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> THE RHYTHM OF PRAYER</div>
              <h2>Seven ministry <em>expressions.</em></h2>
              <p className="heading-sub">The gatherings and expressions through which we pursue our apostolic and prophetic mandate.</p>
            </div>
            <Link href="/programs" className="text-link">Explore programmes <ArrowRight size={16} /></Link>
          </div>
          <div className="events-rhythm-grid">
            {MINISTRY_EXPRESSIONS.map((expression) => (
              <Link className="events-rhythm-card" href={`/programs/${expression.slug}`} key={expression.slug}>
                <span className="program-number">{expression.number}</span>
                <h3>{expression.name}</h3>
                <p>{expression.summary}</p>
                <span className="events-rhythm-schedule">{expression.schedule}</span>
                <span className="events-rhythm-link">View programme <ArrowUpRight size={15} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="event-archive">
        <div className="shell event-archive-inner">
          <div>
            <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> LOOKING BACK</div>
            <h2>Past <em>events.</em></h2>
            <p>Photographs and highlights from completed gatherings will be shared here as the ministry supplies approved media.</p>
          </div>
          <span>ARCHIVE TO BE UPDATED</span>
        </div>
      </section>

      <section className="events-contact-band section-pad">
        <div className="shell events-contact-inner">
          <div>
            <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> NEED HELP?</div>
            <h2>Speak with the <em>ministry.</em></h2>
            <p>For registration help, group attendance, accessibility needs or directions to the venue, contact the ministry team.</p>
          </div>
          <a className="button button-gold" href={`mailto:${SITE.email}`}>{SITE.email} <ArrowUpRight size={16} /></a>
        </div>
      </section>
    </main>
  )
}
