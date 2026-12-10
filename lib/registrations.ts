import 'server-only'
import { randomInt } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import { ADULLAM_EVENT, SITE } from '@/lib/site'

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateRegistrationReference(date = new Date()) {
  let suffix = ''
  for (let index = 0; index < 7; index += 1) {
    suffix += ALPHABET[randomInt(0, ALPHABET.length)]
  }
  return `GBI-ADL-${date.getUTCFullYear()}-${suffix}`
}

export type RegistrationInsert = {
  full_name: string
  email: string
  phone: string
  church_ministry: string | null
  city: string
  event_id: string
  registration_reference: string
  registration_status: 'registered'
  email_status: 'pending'
  consent_given: true
}

export type RegistrationResult =
  | { ok: true; id: string; reference: string; registeredAt: string }
  | { ok: false; reason: 'duplicate' | 'database'; message: string }

export async function insertRegistration(
  supabase: SupabaseClient,
  eventId: string,
  input: { fullName: string; email: string; phone: string; church: string | null; city: string },
): Promise<RegistrationResult> {
  const existing = await supabase
    .from('event_registrations')
    .select('id')
    .eq('event_id', eventId)
    .eq('email', input.email)
    .limit(1)
    .maybeSingle()

  if (existing.error && existing.error.code !== 'PGRST116') {
    return { ok: false, reason: 'database', message: 'We could not check your registration right now.' }
  }
  if (existing.data) {
    return { ok: false, reason: 'duplicate', message: 'This email address is already registered for the event.' }
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = generateRegistrationReference()
    const row: RegistrationInsert = {
      full_name: input.fullName,
      email: input.email,
      phone: input.phone,
      church_ministry: input.church,
      city: input.city,
      event_id: eventId,
      registration_reference: reference,
      registration_status: 'registered',
      email_status: 'pending',
      consent_given: true,
    }
    const { data, error } = await supabase
      .from('event_registrations')
      .insert(row)
      .select('id, registration_reference, registered_at')
      .single()

    if (!error && data) {
      return {
        ok: true,
        id: data.id as string,
        reference: data.registration_reference as string,
        registeredAt: data.registered_at as string,
      }
    }

    if (error?.code === '23505') {
      const message = error.message.toLowerCase()
      if (message.includes('email') || message.includes('event_id')) {
        return { ok: false, reason: 'duplicate', message: 'This email address is already registered for the event.' }
      }
      continue
    }

    return { ok: false, reason: 'database', message: 'We could not save your registration. Please try again.' }
  }

  return { ok: false, reason: 'database', message: 'We could not create a unique registration reference. Please try again.' }
}

export async function findPublishedAdullamEvent(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from('events')
    .select('id, slug, title, start_date, end_date, venue_name, venue_address, registration_enabled, publication_status')
    .eq('slug', ADULLAM_EVENT.slug)
    .eq('registration_enabled', true)
    .in('publication_status', ['published', 'postponed'])
    .maybeSingle()

  if (error || !data) return null
  return data as {
    id: string
    slug: string
    title: string
    start_date: string
    end_date: string
    venue_name: string | null
    venue_address: string | null
    registration_enabled: boolean
    publication_status: string
  }
}

export function registrationEmailDetails(reference: string) {
  return {
    ministry: SITE.name,
    eventTitle: ADULLAM_EVENT.title,
    theme: ADULLAM_EVENT.theme,
    date: ADULLAM_EVENT.dateLabel,
    time: ADULLAM_EVENT.timeLabel,
    venue: `${ADULLAM_EVENT.venue}, ${ADULLAM_EVENT.city}, ${ADULLAM_EVENT.country}`,
    reference,
  }
}
