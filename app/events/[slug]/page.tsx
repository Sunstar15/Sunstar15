import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { AdullamEventPage } from "@/components/website/adullam-page"
import { EventDetailPage, type PublicEventDetail } from "@/components/website/event-detail-page"
import { getPublicSiteUrl, isSupabaseConfigured } from "@/lib/env"
import { createClient } from "@/lib/supabase/server"
import { ADULLAM_EVENT, SITE } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-dynamic"

async function loadEvent(slug: string): Promise<PublicEventDetail | null> {
  if (slug === ADULLAM_EVENT.slug || !isSupabaseConfigured()) return null
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("events")
      .select(
        "slug,title,description,short_description,category,event_type,featured_image,start_date,end_date,start_time,end_time,timezone,venue_name,venue_address,registration_enabled,registration_url",
      )
      .eq("slug", slug)
      .in("publication_status", ["published", "postponed"])
      .maybeSingle()
    if (error || !data) return null
    return data as PublicEventDetail
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  if (slug === ADULLAM_EVENT.slug) {
    return {
      title: "ADULLAM 12 Hours Prayer Retreat 2026",
      description:
        "Register for the ADULLAM 12 Hours Prayer Retreat — ADULLAM: PRAY | PRESS | PREVAIL. Friday, 11 December 2026, 6:00 PM to 6:00 AM, National Stadium, Gymnasium, Abuja.",
      alternates: { canonical: ADULLAM_EVENT.path },
      openGraph: {
        title: "ADULLAM 12 Hours Prayer Retreat 2026 | Grace Breed International Ministries",
        description: "PRAY | PRESS | PREVAIL — 11 December 2026, National Stadium Gymnasium, Abuja. Register free.",
        url: ADULLAM_EVENT.path,
        type: "website",
        images: [{ url: ADULLAM_EVENT.image, alt: "Adullam 12 Hours Prayer Retreat 2026" }],
      },
      twitter: {
        card: "summary_large_image",
        title: "ADULLAM 12 Hours Prayer Retreat 2026",
        description: "PRAY | PRESS | PREVAIL — 11 December 2026, National Stadium Gymnasium, Abuja.",
        images: [ADULLAM_EVENT.image],
      },
    }
  }

  const event = await loadEvent(slug)
  if (!event) return { title: "Event not found" }
  const description = event.short_description || event.description || `A gathering with ${SITE.name}.`
  return {
    title: event.title,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: {
      title: event.title,
      description,
      url: `/events/${event.slug}`,
      type: "website",
      ...(event.featured_image ? { images: [{ url: event.featured_image, alt: event.title }] } : {}),
    },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params

  if (slug === ADULLAM_EVENT.slug) {
    const origin = getPublicSiteUrl()
    const qrEnabled = Boolean(origin)
    const eventJsonLd = {
      "@context": "https://schema.org",
      "@type": "Event",
      name: ADULLAM_EVENT.title,
      description: ADULLAM_EVENT.description,
      startDate: "2026-12-11T18:00:00+01:00",
      endDate: "2026-12-12T06:00:00+01:00",
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "Place",
        name: `${ADULLAM_EVENT.venue}, ${ADULLAM_EVENT.city}`,
        address: {
          "@type": "PostalAddress",
          streetAddress: ADULLAM_EVENT.venue,
          addressLocality: ADULLAM_EVENT.city,
          addressCountry: "NG",
        },
      },
      organizer: {
        "@type": "Organization",
        name: SITE.name,
        url: origin || undefined,
        email: SITE.email,
      },
      image: [ADULLAM_EVENT.image],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "NGN",
        availability: "https://schema.org/InStock",
        url: origin ? new URL(ADULLAM_EVENT.path, origin).toString() : ADULLAM_EVENT.path,
      },
      isAccessibleForFree: true,
    }

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd).replaceAll("<", "\\u003c") }}
        />
        <AdullamEventPage qrEnabled={qrEnabled} />
      </>
    )
  }

  const event = await loadEvent(slug)
  if (!event) notFound()
  return <EventDetailPage event={event} />
}
