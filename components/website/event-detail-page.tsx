import Link from "next/link"
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock3, MapPin } from "lucide-react"
import { SITE } from "@/lib/site"

export type PublicEventDetail = {
  slug: string
  title: string
  description: string | null
  short_description: string | null
  category: string | null
  event_type: string
  featured_image: string | null
  start_date: string
  end_date: string
  start_time: string | null
  end_time: string | null
  timezone: string
  venue_name: string | null
  venue_address: string | null
  registration_enabled: boolean
  registration_url: string | null
}

function formatDay(value: string) {
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" })
}

function formatTime(value: string | null) {
  if (!value) return null
  const [hour, minute] = value.split(":")
  const date = new Date(Date.UTC(2000, 0, 1, Number(hour), Number(minute)))
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })
}

export function EventDetailPage({ event }: { event: PublicEventDetail }) {
  const startTime = formatTime(event.start_time)
  const endTime = formatTime(event.end_time)
  const sameDay = event.start_date === event.end_date
  const dateLabel = sameDay ? formatDay(event.start_date) : `${formatDay(event.start_date)} — ${formatDay(event.end_date)}`
  const timeLabel = startTime ? `${startTime}${endTime ? ` – ${endTime}` : ""}` : null

  return (
    <main className="adullam-page">
      <section className="adullam-hero">
        <div className="adullam-hero-bg" />
        <div className="shell adullam-hero-grid">
          <div className="adullam-hero-copy">
            <Link href="/events" className="event-back light-back"><ArrowLeft size={15} /> All events</Link>
            <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> {event.category || "MINISTRY GATHERING"}</div>
            <h1>{event.title}</h1>
            <p className="adullam-hero-intro">{event.short_description || event.description || `Join ${SITE.name} for this gathering.`}</p>
            <div className="adullam-hero-facts">
              <span><CalendarDays size={17} /> {dateLabel}</span>
              {timeLabel && <span><Clock3 size={17} /> {timeLabel}</span>}
              <span><MapPin size={17} /> {event.venue_address || event.venue_name || "Venue to be announced"}</span>
            </div>
            <div className="adullam-hero-actions">
              {event.registration_enabled && event.registration_url ? (
                <a href={event.registration_url} className="button button-gold" target="_blank" rel="noreferrer">
                  Register for this event <ArrowUpRight size={16} />
                </a>
              ) : null}
              <a href={`mailto:${SITE.email}`} className="button button-glass">Contact the team <ArrowUpRight size={15} /></a>
            </div>
          </div>
          <div className="adullam-poster-wrap">
            {event.featured_image ? (
              <div className="adullam-poster" style={{ padding: 0, overflow: "hidden" }}>
                <img src={event.featured_image} alt={event.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            ) : (
              <div className="adullam-poster" aria-label={event.title}>
                <div className="adullam-poster-top">
                  <img src={SITE.logo} alt={SITE.name} />
                  <span>{SITE.declaration}</span>
                </div>
                <div className="adullam-poster-main">
                  <span className="adullam-poster-identity">{SITE.identity}</span>
                  <strong>{event.title.slice(0, 24)}</strong>
                  <span className="adullam-poster-sub">{event.category || "MINISTRY GATHERING"}</span>
                </div>
                <div className="adullam-poster-bottom">
                  <span>{event.venue_name || "VENUE TO BE ANNOUNCED"}</span>
                  <span>{SITE.motto}</span>
                </div>
              </div>
            )}
            <p className="adullam-poster-caption">{SITE.name}</p>
          </div>
        </div>
      </section>

      <section className="adullam-intro section-pad">
        <div className="shell adullam-intro-grid">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> EVENT DETAILS</div>
            <h2>{event.title}</h2>
          </div>
          <div className="adullam-intro-copy">
            <p style={{ whiteSpace: "pre-wrap" }}>{event.description || event.short_description || "Details for this gathering will be shared by the ministry."}</p>
            <div className="adullam-scripture">
              <span>GATHERING</span>
              <blockquote>{dateLabel}{timeLabel ? ` · ${timeLabel}` : ""}<br />{event.venue_address || event.venue_name || "Venue to be announced"}</blockquote>
            </div>
            <p>
              For questions or assistance, contact <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
