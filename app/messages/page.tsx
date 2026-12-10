import type { Metadata } from "next"
import { ArrowUpRight, CirclePlay } from "lucide-react"
import { suppliedProgramMessages } from "@/lib/programs"
import { SITE } from "@/lib/site"
import { isSupabaseConfigured } from "@/lib/env"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Messages",
  description:
    "Watch messages from Grace Breed International Ministries. Explore apostolic and prophetic teaching on prayer, alignment and Kingdom impact.",
  alternates: { canonical: "/messages" },
}

export const dynamic = "force-dynamic"

type MessageItem = {
  title: string
  description?: string | null
  speaker?: string | null
  url?: string | null
  thumbnail?: string | null
  videoId?: string
}

type MessageRow = {
  title: string
  slug: string
  description: string | null
  speaker: string | null
  video_url: string | null
  thumbnail: string | null
}

async function loadPublishedMessages(): Promise<MessageItem[]> {
  if (!isSupabaseConfigured()) return []
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("messages")
      .select("title,slug,description,speaker,video_url,thumbnail")
      .eq("publication_status", "published")
      .order("published_at", { ascending: false })
      .limit(24)
    if (error || !data?.length) return []
    return (data as MessageRow[]).map((row) => ({
      title: row.title,
      description: row.description,
      speaker: row.speaker,
      url: row.video_url,
      thumbnail: row.thumbnail,
    }))
  } catch {
    return []
  }
}

export default async function MessagesPage() {
  const published = await loadPublishedMessages()
  const items: MessageItem[] = published.length
    ? published
    : suppliedProgramMessages.map((message) => ({
        title: message.title,
        url: message.url,
        videoId: message.videoId,
      }))

  const [featured, ...rest] = items
  const featuredVideoId = featured?.videoId

  return (
    <main>
      <section className="subpage-hero">
        <div className="shell subpage-grid">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> WATCH · LISTEN · GROW</div>
            <h1>Messages for<br /><em>the journey.</em></h1>
            <p>Watch Grace Breed International messages on prayer, apostolic alignment and the mandate to enforce the will of Heaven on earth.</p>
            <a className="button button-dark" href={SITE.youtube} target="_blank" rel="noreferrer">
              Watch on YouTube <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="subpage-photo"><img src="/images/choir-2.jpg" alt="Grace Breed International worship gathering" /></div>
        </div>
      </section>

      <section className="video-page section-pad">
        <div className="shell">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> FEATURED MESSAGE</div><h2>Watch and <em>grow.</em></h2></div>
            <a href={SITE.youtube} target="_blank" rel="noreferrer" className="text-link">Visit the channel <ArrowUpRight size={15} /></a>
          </div>

          {featured && (
            <>
              {featuredVideoId ? (
                <div className="video-frame" style={{ maxWidth: 900 }}>
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${featuredVideoId}`}
                    title={`${featured.title} — Grace Breed International Ministries`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              ) : featured.thumbnail ? (
                <a className="video-feature-card" href={featured.url || SITE.youtube} target="_blank" rel="noreferrer">
                  <img src={featured.thumbnail} alt={featured.title} />
                  <span><CirclePlay size={36} /></span>
                </a>
              ) : null}

              <div className="video-caption">
                <div>
                  <span className="card-category">{featured.speaker ? `FEATURED MESSAGE · ${featured.speaker}` : "FEATURED MESSAGE"}</span>
                  <h2>{featured.title}</h2>
                  {featured.description && <p>{featured.description}</p>}
                </div>
                {featured.url && <a className="text-link" href={featured.url} target="_blank" rel="noreferrer">Open message <ArrowUpRight size={16} /></a>}
              </div>
            </>
          )}

          {rest.length > 0 && (
            <div className="related-message-grid" style={{ marginTop: 34 }}>
              {rest.map((message, index) => (
                <a
                  className="related-message-card"
                  href={message.url || SITE.youtube}
                  target="_blank"
                  rel="noreferrer"
                  key={`${message.title}-${index}`}
                >
                  <span><CirclePlay size={20} /></span>
                  <div>
                    <small>{message.speaker || "GRACE BREED INTERNATIONAL"}</small>
                    <strong>{message.title}</strong>
                  </div>
                  <ArrowUpRight size={17} />
                </a>
              ))}
            </div>
          )}

          <div className="library-note">
            <CirclePlay />
            <p>The ministry message library grows as approved recordings are published. Subscribe on YouTube to be notified of new messages.</p>
          </div>
        </div>
      </section>
    </main>
  )
}
