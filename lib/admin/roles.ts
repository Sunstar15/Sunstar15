export const ADMIN_ROLES = [
  'super_admin',
  'ministry_admin',
  'content_manager',
  'membership_officer',
  'community_moderator',
] as const

export type AdminRole = (typeof ADMIN_ROLES)[number]

export const CONTENT_ROLES = ['super_admin', 'ministry_admin', 'content_manager'] as const
export const MEMBER_ROLES = ['super_admin', 'ministry_admin', 'membership_officer'] as const
export const MODERATION_ROLES = ['super_admin', 'ministry_admin', 'community_moderator'] as const
export const REGISTRATION_ROLES = ['super_admin', 'ministry_admin'] as const
export const CONTACT_ROLES = ['super_admin', 'ministry_admin'] as const

export function hasAnyRole(roles: string[], allowed: readonly string[]) {
  return roles.some((role) => allowed.includes(role))
}

export function canReviewMembers(roles: string[]) {
  return hasAnyRole(roles, MEMBER_ROLES)
}

export function canManageContent(roles: string[]) {
  return hasAnyRole(roles, CONTENT_ROLES)
}

export function canManageRegistrations(roles: string[]) {
  return hasAnyRole(roles, REGISTRATION_ROLES)
}

export function canReadContact(roles: string[]) {
  return hasAnyRole(roles, CONTACT_ROLES)
}

export function canModerateCommunity(roles: string[]) {
  return hasAnyRole(roles, MODERATION_ROLES)
}

export function canManageUsers(roles: string[]) {
  return roles.includes('super_admin')
}

export function isAdminRole(value: unknown): value is AdminRole {
  return typeof value === 'string' && (ADMIN_ROLES as readonly string[]).includes(value)
}
