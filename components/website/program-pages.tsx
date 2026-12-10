import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, ArrowUpRight, CalendarDays, CirclePlay, Sparkles } from "lucide-react"
import { MINISTRY_EXPRESSIONS, SITE, type MinistryExpression } from "@/lib/site"
import { suppliedProgramMessages } from "@/lib/programs"

function ProgramCards() {
  return (
    <div className="program-card-grid">
      {MINISTRY_EXPRESSIONS.map((program) => (
        <Link className="signature-program-card" href={`/programs/${program.slug}`} key={program.slug}>
          <div className="signature-program-image">
            <img src={program.image} alt={`Grace Breed International gathering for ${program.name}`} />
            <span className="program-number">{program.number}</span>
            <span className="program-image-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
            <span className="program-image-shade" />
            <span className="program-card-caption">{program.accent}</span>
          </div>
          <div className="signature-program-copy">
            <span className="program-card-kicker">GRACE BREED INTERNATIONAL</span>
            <h3>{program.name}</h3>
            <span className="program-card-link">{program.registration ? "Register for this gathering" : "Explore programme"} <ArrowRight size={14} /></span>
          </div>
        </Link>
      ))}
    </div>
  )
}

export function UpcomingPrograms() {
  return (
    <section className="programs-section section-pad" aria-labelledby="upcoming-programs-title">
      <div className="shell">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> OUR MINISTRY EXPRESSIONS</div>
            <h2 id="upcoming-programs-title">Our ministry <em>expressions.</em></h2>
            <p className="heading-sub">Seven expressions of one apostolic and prophetic mandate.</p>
          </div>
          <Link href="/programs" className="text-link">Explore all expressions <ArrowRight size={16} /></Link>
        </div>
        <ProgramCards />
      </div>
    </section>
  )
}

export function ProgramsIndexPage() {
  return (
    <main>
      <section className="programs-page-hero">
        <div className="shell programs-page-hero-inner">
          <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> MINISTRY GATHERINGS</div>
          <h1>Seven expressions.<br /><em>One mandate.</em></h1>
          <p>Prayer, apostolic alignment, outreach and media: the rhythms through which Grace Breed International pursues its mandate to enforce the will of Heaven on earth.</p>
          <a className="programs-scroll-link" href="#signature-programs">EXPLORE THE EXPRESSIONS <ArrowRight size={15} /></a>
        </div>
      </section>
      <section className="programs-listing section-pad" id="signature-programs">
        <div className="shell">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> THE RHYTHM OF THE HOUSE</div><h2>Our ministry <em>expressions</em></h2></div>
            <p className="heading-sub">Gather with us in prayer, encounter, training, outreach and media.</p>
          </div>
          <ProgramCards />
        </div>
      </section>
      <section className="program-message-band">
        <div className="shell program-message-inner">
          <div><div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> MESSAGE HIGHLIGHTS</div><h2>Messages from<br /><em>the ministry.</em></h2><p>Watch supplied Grace Breed International messages. No event date or schedule is implied.</p></div>
          <div className="program-message-links">{suppliedProgramMessages.map((message) => <a href={message.url} target="_blank" rel="noreferrer" key={message.videoId}><span><CirclePlay size={19} /></span><strong>{message.title}</strong><ArrowUpRight size={16} /></a>)}</div>
        </div>
      </section>
    </main>
  )
}

function ProgramInfo({ program }: { program: MinistryExpression }) {
  return (
    <aside className="program-info-panel" aria-label="Program information">
      <span className="program-info-kicker">EXPRESSION INFORMATION</span>
      <div className="program-info-row"><CalendarDays size={18} /><div><strong>Rhythm</strong><span>{program.schedule}</span></div></div>
      <div className="program-info-row"><Sparkles size={18} /><div><strong>Registration</strong><span>{program.registration ? "Registration required and free" : "Contact the ministry for details"}</span></div></div>
      {program.registration === "adullam" ? (
        <Link className="program-info-link" href="/events/adullam-12-hours-prayer-retreat">Register for Adullam <ArrowRight size={15} /></Link>
      ) : (
        <Link className="program-info-link" href="/contact">Contact the ministry <ArrowRight size={15} /></Link>
      )}
    </aside>
  )
}

export function ProgramDetailPage({ slug }: { slug: string }) {
  const program = MINISTRY_EXPRESSIONS.find((item) => item.slug === slug)
  if (!program) notFound()

  const isAdullam = program.registration === "adullam"

  return (
    <main>
      <section className="program-detail-hero">
        <img src={program.image} alt={`Grace Breed International gathering for ${program.name}`} />
        <div className="program-detail-shade" />
        <div className="shell program-detail-content">
          <Link href="/programs" className="program-back-link">OUR EXPRESSIONS <ArrowRight size={14} /></Link>
          <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> MINISTRY EXPRESSION {program.number}</div>
          <h1>{program.name}</h1>
          <p>{program.summary}</p>
        </div>
      </section>
      <section className="program-detail-body section-pad">
        <div className="shell program-detail-grid">
          <div className="program-detail-main">
            <div className="eyebrow"><span className="eyebrow-line" /> ABOUT THIS EXPRESSION</div>
            <h2>Part of one<br /><em>apostolic mandate.</em></h2>
            <p>{program.description}</p>
            <p>{SITE.tagline} {SITE.motto}</p>
            {isAdullam && (
              <div className="program-edit-note">
                Adullam 2026 holds on {`Friday, 11 December 2026`} at the National Stadium, Gymnasium, Abuja, from 6:00 PM to 6:00 AM. Registration is free and required.
              </div>
            )}
          </div>
          <ProgramInfo program={program} />
        </div>
      </section>
      <section className="program-media-section section-pad">
        <div className="shell">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> PHOTOGRAPHS & VIDEO</div><h2>Ministry <em>highlights.</em></h2></div></div>
          <div className="program-media-grid">
            <figure className="program-gallery-photo"><img src={program.image} alt={`Photograph from a Grace Breed International ${program.name} gathering`} /><figcaption>Ministry gathering · {program.name}</figcaption></figure>
            {suppliedProgramMessages.map((item) => (
              <article className="program-video-card" key={item.videoId}>
                <div className="program-video-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${item.videoId}`} title={`${item.title} — Grace Breed International`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
                <div className="program-video-caption"><span>VIDEO HIGHLIGHT</span><h3>{item.title}</h3><a href={item.url} target="_blank" rel="noreferrer">Watch on YouTube <ArrowUpRight size={14} /></a></div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="program-related-messages section-pad">
        <div className="shell">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> RELATED MESSAGES</div><h2>Continue the <em>journey.</em></h2></div></div>
          <div className="related-message-grid">{suppliedProgramMessages.map((message) => <a className="related-message-card" href={message.url} target="_blank" rel="noreferrer" key={message.videoId}><span><CirclePlay size={20} /></span><div><small>GRACE BREED INTERNATIONAL</small><strong>{message.title}</strong></div><ArrowUpRight size={17} /></a>)}</div>
        </div>
      </section>
    </main>
  )
}

export function generateProgramParams() {
  return MINISTRY_EXPRESSIONS.map(({ slug }) => ({ slug }))
}
