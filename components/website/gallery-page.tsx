import Link from "next/link"
import { ArrowUpRight, ArrowRight } from "lucide-react"

export type PublicGalleryItem = {
  title: string
  description?: string | null
  media_url: string
  media_type: "image" | "video"
  category?: string | null
}

export const fallbackGalleryItems: PublicGalleryItem[] = [
  { media_url: "/images/choir-1.jpg", title: "Worship & prayer", category: "GATHERINGS", description: "Moments of worship and prayer in the house.", media_type: "image" },
  { media_url: "/images/choir-2.jpg", title: "Life together", category: "COMMUNITY", description: "The Grace Breed community gathered in fellowship.", media_type: "image" },
  { media_url: "/images/members.jpg", title: "The ministry community", category: "COMMUNITY", description: "Members of the Grace Breed International community.", media_type: "image" },
  { media_url: "/images/pastor-1.jpg", title: "Apostolic & prophetic voice", category: "LEADERSHIP", description: "Ministry leadership in session.", media_type: "image" },
]

export function GalleryPage({ items = fallbackGalleryItems }: { items?: PublicGalleryItem[] }) {
  const gallery = items.length ? items : fallbackGalleryItems
  return (
    <main>
      <section className="subpage-hero">
        <div className="shell subpage-grid">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> MOMENTS OF GRACE</div>
            <h1>Faith in<br /><em>frames.</em></h1>
            <p>Photographs from the life of the ministry. Only approved media supplied by Grace Breed International Ministries is displayed here.</p>
            <Link href="/events" className="button button-dark">Explore events <ArrowRight size={16} /></Link>
          </div>
          <div className="subpage-photo"><img src="/images/choir-2.jpg" alt="Worship gathering" /></div>
        </div>
      </section>
      <section className="content-panels section-pad">
        <div className="shell">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> MINISTRY GALLERY</div><h2>Glimpses of <em>the house.</em></h2></div>
          </div>
          <div className="gallery-grid">
            {gallery.map((image, index) => (
              <figure className={`gallery-item${index === 0 ? " gallery-feature" : ""}`} key={`${image.media_url}-${index}`}>
                {image.media_type === "video" ? (
                  <a className="gallery-video-link" href={image.media_url} target="_blank" rel="noreferrer">
                    <span className="gallery-video-label"><ArrowUpRight size={18} /> Watch video</span>
                  </a>
                ) : (
                  <img src={image.media_url} alt={image.title} />
                )}
                <figcaption>
                  <span>{image.category || "MINISTRY"}</span>
                  <strong>{image.title}</strong>
                  {image.description && <p className="form-note" style={{ marginTop: 6 }}>{image.description}</p>}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
