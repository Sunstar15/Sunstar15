import type { Metadata } from "next"
import { EventsPage, type PublicEventSummary } from "@/components/website/events-page"
import { isSupabaseConfigured } from "@/lib/env"
import { createClient } from "@/lib/supabase/server"
import { ADULLAM_EVENT } from "@/lib/site"

export const metadata: Metadata = {
  title: "Events & Gatherings",
  description:
    "Gather with Grace Breed International Ministries. Explore upcoming prayer gatherings and register for the ADULLAM 12 Hours Prayer Retreat on 11 December 2026 in Abuja.",
  alternates: { canonical: "/events" },
}

export const dynamic = "force-dynamic"

async function loadUpcomingEvents(): Promise<PublicEventSummary[]> {
  if (!isSupabaseConfigured()) return []
  try {
    const supabase = await createClient()
    const today = new Date().toISOString().slice(0, 10)
    const { data, error } = await supabase
      .from("events")
      .select("slug,title,start_date,end_date,venue_name,venue_address,short_description,category,featured_image")
      .in("publication_status", ["published", "postponed"])
      .gte("end_date", today)
      .order("start_date", { ascending: true })
      .limit(12)
    if (error || !data) return []
    return (data as PublicEventSummary[]).filter((event) => event.slug !== ADULLAM_EVENT.slug)
  } catch {
    return []
  }
}

export default async function Page() {
  const upcoming = await loadUpcomingEvents()
  return <EventsPage upcoming={upcoming} />
}
