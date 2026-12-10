'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAnyAdminRole, CONTACT_ROLES } from '@/lib/admin/auth'

function back(params: Record<string, string>): never {
  redirect(`/admin/contact?${new URLSearchParams(params).toString()}`)
}

export async function setContactStatus(formData: FormData) {
  const { supabase } = await requireAnyAdminRole(CONTACT_ROLES)
  const id = String(formData.get('id') ?? '')
  const status = String(formData.get('status') ?? '')
  if (!id || !['new', 'read', 'archived'].includes(status)) back({ error: 'Invalid message status.' })

  const { error } = await supabase.from('contact_messages').update({ status }).eq('id', id)
  if (error) back({ error: 'The message could not be updated.' })
  revalidatePath('/admin/contact')
  back({ notice: `Message marked ${status}.` })
}

export async function deleteContactMessage(formData: FormData) {
  const { supabase } = await requireAnyAdminRole(CONTACT_ROLES)
  const id = String(formData.get('id') ?? '')
  if (!id) back({ error: 'Message not found.' })

  const { error } = await supabase.from('contact_messages').delete().eq('id', id)
  if (error) back({ error: 'The message could not be deleted.' })
  revalidatePath('/admin/contact')
  back({ notice: 'Message deleted.' })
}
