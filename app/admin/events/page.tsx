import { CalendarDays, ExternalLink, Plus } from 'lucide-react'
import { AdminShell } from '@/components/admin/admin-shell'
import { formatDay, readNotice } from '@/lib/admin/common'
import { canManageRegistrations, requireAnyAdminRole, CONTENT_ROLES } from '@/lib/admin/auth'
import { createEvent, setEventState, updateEvent } from './actions'

export const metadata = { title: 'Events administration' }

const EVENT_TYPES = ['physical', 'online', 'hybrid'] as const
const PUBLICATION_STATUSES = ['draft', 'scheduled', 'published', 'postponed', 'cancelled', 'completed'] as const

type EventRow = {
  id: string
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
  published_at: string | null
  created_at: string
}

function EventFields({ event }: { event?: EventRow }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="flex flex-col gap-1 text-xs font-semibold">Title
        <input name="title" defaultValue={event?.title} required minLength={3} maxLength={200} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">Slug
        <input name="slug" defaultValue={event?.slug} required maxLength={160} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">Start date
        <input type="date" name="start_date" defaultValue={event?.start_date} required className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">End date
        <input type="date" name="end_date" defaultValue={event?.end_date} required className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">Start time
        <input type="time" name="start_time" defaultValue={event?.start_time?.slice(0, 5) ?? ''} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">End time
        <input type="time" name="end_time" defaultValue={event?.end_time?.slice(0, 5) ?? ''} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">Venue
        <input name="venue_name" defaultValue={event?.venue_name ?? ''} maxLength={200} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">Venue address
        <input name="venue_address" defaultValue={event?.venue_address ?? ''} maxLength={400} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">Event type
        <select name="event_type" defaultValue={event?.event_type ?? 'physical'} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal">
          {EVENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">Publication status
        <select name="publication_status" defaultValue={event?.publication_status ?? 'draft'} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal">
          {PUBLICATION_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">Category
        <input name="category" defaultValue={event?.category ?? ''} maxLength={120} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">Timezone
        <input name="timezone" defaultValue={event?.timezone ?? 'Africa/Lagos'} maxLength={60} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold md:col-span-2">Featured image path or URL
        <input name="featured_image" defaultValue={event?.featured_image ?? ''} maxLength={500} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold md:col-span-2">Short description
        <textarea name="short_description" defaultValue={event?.short_description ?? ''} rows={2} maxLength={400} className="rounded-md border border-border bg-background px-3 py-2 text-sm font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold md:col-span-2">Full description
        <textarea name="description" defaultValue={event?.description ?? ''} rows={6} maxLength={8000} className="rounded-md border border-border bg-background px-3 py-2 text-sm font-normal" />
      </label>
      <div className="flex flex-wrap gap-5 md:col-span-2">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" name="registration_enabled" defaultChecked={event?.registration_enabled ?? false} /> Registration enabled
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" name="featured" defaultChecked={event?.featured ?? false} /> Featured event
        </label>
      </div>
    </div>
  )
}

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const { supabase, user, roles } = await requireAnyAdminRole(CONTENT_ROLES)
  const params = await searchParams
  const { notice, error: actionError } = readNotice(params)
  const registrationsAccess = canManageRegistrations(roles)
  const { data, error } = await supabase
    .from('events')
    .select('id,title,slug,description,short_description,category,event_type,featured_image,start_date,end_date,start_time,end_time,timezone,venue_name,venue_address,registration_enabled,publication_status,featured,published_at,created_at')
    .order('start_date', { ascending: false })

  const events = (data ?? []) as EventRow[]

  return (
    <AdminShell section="Events" email={user.email} roles={roles}>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase tracking-widest text-primary">Ministry calendar</span>
        <h1 className="text-3xl font-semibold tracking-tight">Events</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Create and edit gatherings, control publication and manage Adullam registration availability. Published events appear on the public website.
        </p>
      </div>

      {notice && <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
      {actionError && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">{actionError}</p>}
      {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">Events could not be loaded. Confirm the database migration has been applied.</p>}

      <details className="rounded-xl border border-border bg-background">
        <summary className="flex cursor-pointer items-center gap-2 p-5 text-sm font-semibold">
          <Plus size={17} /> Create an event
        </summary>
        <form action={createEvent} className="border-t border-border p-5">
          <EventFields />
          <button type="submit" className="mt-5 h-10 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground">Create event</button>
        </form>
      </details>

      {!events.length && !error && (
        <p className="rounded-xl border border-border bg-background p-6 text-sm text-muted-foreground">No events yet. Create the first gathering above.</p>
      )}

      <div className="flex flex-col gap-4">
        {events.map((event) => (
          <article key={event.id} className="rounded-xl border border-border bg-background">
            <div className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold capitalize">{event.publication_status}</span>
                  {event.registration_enabled && <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">Registration open</span>}
                  {event.featured && <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">Featured</span>}
                </div>
                <h2 className="mt-2 text-xl font-semibold">{event.title}</h2>
                <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><CalendarDays size={14} /> {formatDay(event.start_date)} – {formatDay(event.end_date)}</span>
                  <span>{event.venue_name || 'Venue not set'}</span>
                  <span className="font-mono text-xs">/events/{event.slug}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {event.publication_status === 'published' ? (
                  <a href={`/events/${event.slug}`} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-semibold">
                    View page <ExternalLink size={13} />
                  </a>
                ) : null}
                {registrationsAccess && event.slug === 'adullam-12-hours-prayer-retreat' && (
                  <a href="/admin/registrations" className="inline-flex h-9 items-center rounded-md border border-border px-3 text-xs font-semibold">
                    Registrations
                  </a>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border px-5 py-3">
              <form action={setEventState} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={event.id} />
                <input type="hidden" name="publication_status" value={event.publication_status === 'published' ? 'draft' : 'published'} />
                <button type="submit" className="h-8 rounded-md border border-border px-3 text-xs font-semibold hover:bg-muted">
                  {event.publication_status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
              </form>
              <form action={setEventState} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={event.id} />
                <input type="hidden" name="registration_enabled" value={String(!event.registration_enabled)} />
                <button type="submit" className="h-8 rounded-md border border-border px-3 text-xs font-semibold hover:bg-muted">
                  {event.registration_enabled ? 'Close registration' : 'Open registration'}
                </button>
              </form>
            </div>

            <details className="border-t border-border">
              <summary className="cursor-pointer p-4 text-sm font-semibold">Edit event details</summary>
              <form action={updateEvent} className="p-5 pt-0">
                <input type="hidden" name="id" value={event.id} />
                <EventFields event={event} />
                <button type="submit" className="mt-5 h-10 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground">Save changes</button>
              </form>
            </details>
          </article>
        ))}
      </div>
    </AdminShell>
  )
}
