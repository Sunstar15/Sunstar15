import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, CalendarDays, HeartHandshake, UsersRound } from "lucide-react"
import { ADULLAM_EVENT, SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Community",
  description: "Connect with Grace Breed International Ministries through membership, prayer, testimonies and gatherings in Abuja.",
  alternates: { canonical: "/community" },
}

export default function CommunityPage() {
  return (
    <main>
      <section className="subpage-hero">
        <div className="shell subpage-grid">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> YOU BELONG HERE</div>
            <h1>Be part of<br /><em>the community.</em></h1>
            <p>Connect, grow, participate and journey together with believers through Grace Breed International Ministries.</p>
            <Link className="button button-dark" href="/membership/register">Become a member <ArrowRight size={16} /></Link>
          </div>
          <div className="subpage-photo"><img src="/images/members.jpg" alt="The Grace Breed International community" /></div>
        </div>
      </section>

      <section className="content-panels section-pad">
        <div className="shell">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> LIFE TOGETHER</div><h2>Ways to <em>connect.</em></h2></div>
          </div>
          <div className="community-actions">
            <Link href="/membership/register">
              <UsersRound />
              <h2>Become a member</h2>
              <p>Apply to join the community. Applications are reviewed by an administrator.</p>
              <span>Start an application <ArrowRight size={15} /></span>
            </Link>
            <Link href="/prayer">
              <HeartHandshake />
              <h2>Share a prayer request</h2>
              <p>Send a private request to the ministry prayer team.</p>
              <span>Share a request <ArrowRight size={15} /></span>
            </Link>
            <Link href="/testimony">
              <ArrowUpRight />
              <h2>Share a testimony</h2>
              <p>Tell the community what God has done. Testimonies are reviewed before publication.</p>
              <span>Share your story <ArrowRight size={15} /></span>
            </Link>
            <Link href={ADULLAM_EVENT.path}>
              <CalendarDays />
              <h2>Attend Adullam 2026</h2>
              <p>Register for twelve hours of prayer on Friday, 11 December 2026.</p>
              <span>Register free <ArrowRight size={15} /></span>
            </Link>
          </div>
          <p className="form-note" style={{ marginTop: 24 }}>Ministry address: {SITE.address}</p>
        </div>
      </section>
    </main>
  )
}
