import type { Metadata } from "next"
import { AboutPage } from "@/components/website/about-page"

export const metadata: Metadata = {
  title: "About the Ministry",
  description:
    "Grace Breed International Ministries is an apostolic and prophetic mandate birthing reformers through prevailing prayer and apostolic alignment. Learn our mandate, vision, convictions and leadership.",
  alternates: { canonical: "/about" },
}

export default function Page() {
  return <AboutPage />
}
