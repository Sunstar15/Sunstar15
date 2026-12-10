import Link from "next/link"
import { ArrowUpRight, Play } from "lucide-react"
import { MINISTRY_EXPRESSIONS, SITE } from "@/lib/site"

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <img src={SITE.logo} alt={SITE.name} />
          <p>{SITE.tagline}</p>
          <p className="footer-motto">{SITE.motto}</p>
          <a className="footer-youtube" href={SITE.youtube} target="_blank" rel="noreferrer">
            <Play size={16} /> Watch on YouTube <ArrowUpRight size={14} />
          </a>
        </div>
        <div>
          <h3>Ministry</h3>
          <Link href="/about">About us</Link>
          <Link href="/about#mandate">Our mandate</Link>
          <Link href="/about#expressions">Seven expressions</Link>
          <Link href="/about#convictions">Governing convictions</Link>
          <Link href="/messages">Messages</Link>
          <Link href="/gallery">Gallery</Link>
        </div>
        <div>
          <h3>Gatherings</h3>
          {MINISTRY_EXPRESSIONS.slice(0, 5).map((expression) => (
            <Link href={`/programs/${expression.slug}`} key={expression.slug}>
              {expression.name}
            </Link>
          ))}
          <Link href="/events">All events</Link>
        </div>
        <div>
          <h3>Connect</h3>
          <Link href="/events/adullam-12-hours-prayer-retreat">Adullam registration</Link>
          <Link href="/membership/register">Create an account</Link>
          <Link href="/membership/login">Member sign in</Link>
          <Link href="/prayer">Prayer request</Link>
          <Link href="/testimony">Share a testimony</Link>
          <Link href="/contact">Contact the ministry <ArrowUpRight size={13} /></Link>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          <p className="footer-muted">{SITE.address}</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {SITE.name}</span>
        <span>{SITE.coreMandate}</span>
        <span className="footer-policies">
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms">Terms &amp; conditions</Link>
        </span>
      </div>
    </footer>
  )
}
