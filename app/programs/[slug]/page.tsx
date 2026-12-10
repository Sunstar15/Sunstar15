import type { Metadata } from "next"
import { ProgramDetailPage, generateProgramParams } from "@/components/website/program-pages"

export function generateStaticParams() {
  return generateProgramParams()
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const programName = slug.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ")
  return {
    title: programName,
    description: `${programName} — a signature ministry program of Grace Breed International.`,
  }
}

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <ProgramDetailPage slug={slug} />
}
