import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  MembershipDashboardPage,
  MembershipLoginPage,
  MembershipPendingPage,
  MembershipProfilePage,
  MembershipRegistrationPage,
  MembershipStatusPage,
} from "@/components/membership/membership-pages"

const membershipSections = ["register", "login", "pending", "status", "dashboard", "profile"] as const

type MembershipSection = (typeof membershipSections)[number]

const membershipPages = {
  register: MembershipRegistrationPage,
  login: MembershipLoginPage,
  pending: MembershipPendingPage,
  status: MembershipStatusPage,
  dashboard: MembershipDashboardPage,
  profile: MembershipProfilePage,
} satisfies Record<MembershipSection, () => React.ReactNode>

const pageTitles: Record<MembershipSection, string> = {
  register: "Become a member",
  login: "Member sign in",
  pending: "Application pending",
  status: "Membership status",
  dashboard: "Member dashboard",
  profile: "Member profile",
}

export function generateStaticParams() {
  return membershipSections.map((section) => ({ section }))
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params
  const title = pageTitles[section as MembershipSection] ?? "Membership"
  return { title, description: "Membership application, approval status, and member access for Grace Breed International." }
}

export default async function MembershipPage({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ confirmation?: string }> }) {
  const { section } = await params
  if (!membershipSections.includes(section as MembershipSection)) notFound()
  if (section === "login") {
    const { confirmation } = await searchParams
    return <MembershipLoginPage confirmationError={confirmation === "error"} />
  }
  const Page = membershipPages[section as MembershipSection]
  return <Page />
}
