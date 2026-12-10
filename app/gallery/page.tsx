import type { Metadata } from "next"
import { GalleryPage, fallbackGalleryItems, type PublicGalleryItem } from "@/components/website/gallery-page"
import { isSupabaseConfigured } from "@/lib/env"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photographs from Grace Breed International Ministries gatherings, worship and community.",
  alternates: { canonical: "/gallery" },
}

export const dynamic = "force-dynamic"

async function loadGallery(): Promise<PublicGalleryItem[]> {
  if (!isSupabaseConfigured()) return fallbackGalleryItems
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("media_gallery")
      .select("title,description,media_url,media_type,category")
      .eq("publication_status", "published")
      .order("created_at", { ascending: false })
      .limit(60)
    if (error || !data?.length) return fallbackGalleryItems
    return (data as PublicGalleryItem[]).filter((item) => item.media_url)
  } catch {
    return fallbackGalleryItems
  }
}

export default async function Page() {
  const items = await loadGallery()
  return <GalleryPage items={items} />
}
