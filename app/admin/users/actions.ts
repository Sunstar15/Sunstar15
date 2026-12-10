'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireSuperAdmin } from '@/lib/admin/auth'
import { isAdminRole } from '@/lib/admin/roles'

function back(params: Record<string, string>): never {
  redirect(`/admin/users?${new URLSearchParams(params).toString()}`)
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function grantRole(formData: FormData) {
  const { supabase, user } = await requireSuperAdmin()
  const userId = String(formData.get('user_id') ?? '').trim()
  const role = String(formData.get('role') ?? '')

  if (!UUID_PATTERN.test(userId)) back({ error: 'Enter a valid Supabase user UUID.' })
  if (!isAdminRole(role)) back({ error: 'Choose a valid administrator role.' })
  if (userId === user.id) back({ error: 'You cannot change your own roles here. Ask another super administrator.' })

  const { error } = await supabase.from('user_roles').insert({ user_id: userId, role, assigned_by: user.id })
  if (error) {
    back({
      error:
        error.code === '23505'
          ? 'That account already has this role.'
          : error.code === '23503'
            ? 'No account exists with that user ID.'
            : 'The role could not be assigned.',
    })
  }

  revalidatePath('/admin/users')
  back({ notice: `${role.replaceAll('_', ' ')} role granted.` })
}

export async function revokeRole(formData: FormData) {
  const { supabase, user } = await requireSuperAdmin()
  const id = String(formData.get('id') ?? '')
  const userId = String(formData.get('user_id') ?? '')
  if (!id) back({ error: 'Role record not found.' })
  if (userId === user.id) back({ error: 'You cannot remove your own roles.' })

  const { error } = await supabase.from('user_roles').delete().eq('id', id)
  if (error) back({ error: 'The role could not be removed.' })

  revalidatePath('/admin/users')
  back({ notice: 'Role removed.' })
}
