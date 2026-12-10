'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAnyAdminRole, CONTENT_ROLES } from '@/lib/admin/auth'

const EVENT_TYPES = ['physical', 'online', 'hybrid']
const PUBLICATION_STATUSES = ['draft', 'scheduled', 'published', 'postponed', 'cancelled', 'completed']
const PUBLISHED_STATUSES = new Set(['published', 'postponed', 'cancelled', 'completed'])

function back(params: Record<string, string>): never {
  redirect(`/admin/events?${new URLSearchParams(params).toString()}`)
}

function clean(value: FormDataEntryValue | null, max = 500) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

type EventFields = {
  title: string
  slug: string
  description: string | null
  short_description: string | null
  category: string | null
  event_type: string
  featured_image: string | null
  start_date: string
  end_date: string
  start_time: string | null
  end_time: string | null
  timezone: string
  venue_name: string | null
  venue_address: string | null
  registration_enabled: boolean
  publication_status: string
  featured: boolean
}

function parseEvent(formData: FormData): { ok: true; value: EventFields } | { ok: false; error: string } {
  const title = clean(formData.get('title'), 200)
  const slug = clean(formData.get('slug'), 160).toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
  const startDate = clean(formData.get('start_date'), 10)
  const endDate = clean(formData.get('end_date'), 10)
  const eventType = clean(formData.get('event_type'), 20)
  const publicationStatus = clean(formData.get('publication_status'), 20)
  const startTime = clean(formData.get('start_time'), 8) || null
  const endTime = clean(formData.get('end_time'), 8) || null

  if (title.length < 3) return { ok: false, error: 'Enter an event title.' }
  if (!slug) return { ok: false, error: 'Enter a URL slug using letters, numbers and hyphens.' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) return { ok: false, error: 'Enter valid start and end dates.' }
  if (endDate < startDate) return { ok: false, error: 'The end date cannot be before the start date.' }
  if (!EVENT_TYPES.includes(eventType)) return { ok: false, error: 'Choose a valid event type.' }
  if (!PUBLICATION_STATUSES.includes(publicationStatus)) return { ok: false, error: 'Choose a valid publication status.' }
  if (startTime && endTime && startDate === endDate && endTime < startTime) return { ok: false, error: 'The end time cannot be before the start time on the same day.' }

  return {
    ok: true,
    value: {
      title,
      slug,
      description: clean(formData.get('description'), 8000) || null,
      short_description: clean(formData.get('short_description'), 400) || null,
      category: clean(formData.get('category'), 120) || null,
      event_type: eventType,
      featured_image: clean(formData.get('featured_image'), 500) || null,
      start_date: startDate,
      end_date: endDate,
      start_time: startTime,
      end_time: endTime,
      timezone: clean(formData.get('timezone'), 60) || 'Africa/Lagos',
      venue_name: clean(formData.get('venue_name'), 200) || null,
      venue_address: clean(formData.get('venue_address'), 400) || null,
      registration_enabled: formData.get('registration_enabled') === 'on',
      publication_status: publicationStatus,
      featured: formData.get('featured') === 'on',
    },
  }
}

export async function createEvent(formData: FormData) {
  const { supabase, user } = await requireAnyAdminRole(CONTENT_ROLES)
  const parsed = parseEvent(formData)
  if (!parsed.ok) back({ error: parsed.error })

  const { error } = await supabase.from('events').insert({
    ...parsed.value,
    created_by: user.id,
    updated_by: user.id,
    published_at: PUBLISHED_STATUSES.has(parsed.value.publication_status) ? new Date().toISOString() : null,
  })

  if (error) back({ error: error.code === '23505' ? 'That event slug is already in use.' : 'The event could not be created.' })
  revalidatePath('/admin/events')
  revalidatePath('/events')
  back({ notice: 'Event created.' })
}

export async function updateEvent(formData: FormData) {
  const { supabase, user } = await requireAnyAdminRole(CONTENT_ROLES)
  const id = clean(formData.get('id'), 64)
  if (!id) back({ error: 'Event not found.' })
  const parsed = parseEvent(formData)
  if (!parsed.ok) back({ error: parsed.error })

  const { error } = await supabase
    .from('events')
    .update({
      ...parsed.value,
      updated_by: user.id,
      ...(PUBLISHED_STATUSES.has(parsed.value.publication_status)
        ? { published_at: new Date().toISOString() }
        : parsed.value.publication_status === 'draft'
          ? { published_at: null }
          : {}),
    })
    .eq('id', id)

  if (error) back({ error: error.code === '23505' ? 'That event slug is already in use.' : 'The event could not be updated.' })
  revalidatePath('/admin/events')
  revalidatePath('/events')
  revalidatePath('/')
  back({ notice: 'Event updated.' })
}

export async function setEventState(formData: FormData) {
  const { supabase, user } = await requireAnyAdminRole(CONTENT_ROLES)
  const id = clean(formData.get('id'), 64)
  const publicationStatus = clean(formData.get('publication_status'), 20)
  const registrationEnabled = clean(formData.get('registration_enabled'), 5)
  if (!id) back({ error: 'Event not found.' })

  const update: Record<string, unknown> = { updated_by: user.id }
  if (PUBLICATION_STATUSES.includes(publicationStatus)) {
    update.publication_status = publicationStatus
    if (publicationStatus === 'draft') update.published_at = null
    else if (PUBLISHED_STATUSES.has(publicationStatus)) update.published_at = new Date().toISOString()
  }
  if (registrationEnabled === 'true' || registrationEnabled === 'false') {
    update.registration_enabled = registrationEnabled === 'true'
  }

  const { error } = await supabase.from('events').update(update).eq('id', id)
  if (error) back({ error: 'The event state could not be changed.' })

  revalidatePath('/admin/events')
  revalidatePath('/events')
  revalidatePath('/')
  back({ notice: 'Event state updated.' })
}
