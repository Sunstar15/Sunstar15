import 'server-only'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/env'
import { ADMIN_ROLES, hasAnyRole, type AdminRole } from '@/lib/admin/roles'

export {
  ADMIN_ROLES,
  CONTENT_ROLES,
  MEMBER_ROLES,
  MODERATION_ROLES,
  REGISTRATION_ROLES,
  CONTACT_ROLES,
  hasAnyRole,
  canReviewMembers,
  canManageContent,
  canManageRegistrations,
  canReadContact,
  canModerateCommunity,
  canManageUsers,
  isAdminRole,
} from '@/lib/admin/roles'
export type { AdminRole } from '@/lib/admin/roles'

export async function requireAdmin() {
  if (!isSupabaseConfigured()) redirect('/admin/login?config=missing')

  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) redirect('/admin/login')

  const { data, error } = await supabase.from('user_roles').select('role').eq('user_id', user.id)
  if (error) throw new Error('Unable to verify administrator access')

  const roles = (data ?? [])
    .map((row) => row.role as string)
    .filter((role): role is AdminRole => (ADMIN_ROLES as readonly string[]).includes(role))

  if (!roles.length) redirect('/admin/login?access=denied')
  return { supabase, user, roles: roles as string[] }
}

/**
 * Verifies admin access and requires at least one of the allowed roles.
 * Redirects instead of throwing so navigation stays inside the dashboard.
 */
export async function requireAnyAdminRole(allowed: readonly string[]) {
  const context = await requireAdmin()
  if (!hasAnyRole(context.roles, allowed)) redirect('/admin?access=denied')
  return context
}

export async function requireSuperAdmin() {
  const context = await requireAdmin()
  if (!context.roles.includes('super_admin')) redirect('/admin?access=denied')
  return context
}
