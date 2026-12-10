import type { Metadata } from "next"
import { ProgramsIndexPage } from "@/components/website/program-pages"

export const metadata: Metadata = {
  title: "Our Programmes",
  description: "Explore the seven ministry expressions of Grace Breed International Ministries: prayer, encounter, training, retreat, outreach and media.",
}

export default function ProgramsPage() {
  return <ProgramsIndexPage />
}
