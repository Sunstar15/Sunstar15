export const MEMBERSHIP_STATUSES = ["pending", "approved", "rejected"] as const

export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number]

export interface MembershipApplicationFields {
  id: string
  userId: string
  fullName: string
  email: string
  phone: string
  country: string
  city: string
  submittedAt: string
}

export type MembershipApplication = MembershipApplicationFields & (
  | {
      status: "pending"
      reviewedAt: null
      reviewedByAdminId: null
    }
  | {
      status: "approved" | "rejected"
      reviewedAt: string
      reviewedByAdminId: string
    }
)

export type NewMembershipApplication = Omit<MembershipApplicationFields, "id"> & {
  status: "pending"
  reviewedAt: null
  reviewedByAdminId: null
}

export interface MembershipAdministrator {
  userId: string
  role: "administrator"
}

export interface MembershipReviewRequest {
  applicationId: string
  outcome: "approved" | "rejected"
  note?: string
}

export interface MemberDashboardSnapshot {
  userId: string
  fullName: string
  email: string
  membershipStatus: "approved"
  joinedAt: string | null
}

// These types describe a future service boundary; Supabase policies and server handlers must still authorize every operation.
export interface MembershipDataSource {
  createApplication(input: NewMembershipApplication): Promise<MembershipApplication>
  getApplicationForMember(userId: string): Promise<MembershipApplication | null>
  listPendingApplications(actor: MembershipAdministrator): Promise<MembershipApplication[]>
  reviewPendingApplication(
    actor: MembershipAdministrator,
    request: MembershipReviewRequest,
  ): Promise<MembershipApplication>
  getApprovedDashboard(userId: string): Promise<MemberDashboardSnapshot | null>
}
