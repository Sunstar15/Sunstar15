'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAnyAdminRole, REGISTRATION_ROLES } from '@/lib/admin/auth'
import { isRegistrationStatus } from '@/lib/validation'
import { sendRegistrationEmails } from '@/lib/email/send'

function back(params: Record<string, string>): never {
  redirect(`/admin/registrations?${new URLSearchParams(params).toString()}`)
}

export async function updateRegistrationStatus(formData: FormData) {
  const { supabase, roles } = await requireAnyAdminRole(REGISTRATION_ROLES)
  if (!roles.length) back({ error: 'You do not have permission to change registrations.' })

  const id = String(formData.get('id') ?? '')
  const status = String(formData.get('status') ?? '')
  if (!id || !isRegistrationStatus(status)) back({ error: 'The requested registration status is invalid.' })

  const { error } = await supabase.from('event_registrations').update({ registration_status: status }).eq('id', id)
  if (error) back({ error: 'The registration could not be updated. Please try again.' })

  revalidatePath('/admin/registrations')
  back({ notice: `Registration marked as ${status}.` })
}

export async function resendRegistrationEmail(formData: FormData) {
  const { supabase } = await requireAnyAdminRole(REGISTRATION_ROLES)
  const id = String(formData.get('id') ?? '')
  if (!id) back({ error: 'Registration not found.' })

  const { data: registration, error } = await supabase
    .from('event_registrations')
    .select('id,full_name,email,phone,church_ministry,city,registration_reference')
    .eq('id', id)
    .maybeSingle()

  if (error || !registration) back({ error: 'Registration not found.' })

  const result = await sendRegistrationEmails({
    fullName: registration.full_name as string,
    email: registration.email as string,
    phone: (registration.phone as string) ?? '',
    church: (registration.church_ministry as string | null) ?? null,
    city: (registration.city as string) ?? '',
    reference: registration.registration_reference as string,
  })

  const { error: updateError } = await supabase
    .from('event_registrations')
    .update({ email_status: result.status, email_error: result.detail, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (updateError) back({ error: 'The email result could not be saved.' })

  revalidatePath('/admin/registrations')
  if (result.status === 'not_configured') {
    back({ error: 'Email is not configured on this deployment. Set RESEND_API_KEY and RESEND_FROM_EMAIL to send confirmations.' })
  }
  back({ notice: result.status === 'sent' ? 'Confirmation email sent to the participant and the ministry inbox.' : 'Email delivery was partial. Review the email status for this registration.' })
}
