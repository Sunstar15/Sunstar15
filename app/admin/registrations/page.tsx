import Link from 'next/link'
import { Download, MailCheck, Search } from 'lucide-react'
import { AdminShell } from '@/components/admin/admin-shell'
import { formatDate, pageNumber, readNotice, sanitiseSearch } from '@/lib/admin/common'
import { requireAnyAdminRole, REGISTRATION_ROLES } from '@/lib/admin/auth'
import { REGISTRATION_STATUSES, isRegistrationStatus } from '@/lib/validation'
import { resendRegistrationEmail, updateRegistrationStatus } from './actions'

export const metadata = { title: 'Adullam registrations' }

const PAGE_SIZE = 25

const emailStatusStyles: Record<string, string> = {
  sent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  partial: 'bg-amber-50 text-amber-800 border-amber-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
  not_configured: 'bg-slate-100 text-slate-700 border-slate-200',
  pending: 'bg-slate-100 text-slate-700 border-slate-200',
}

type Registration = {
  id: string
  registration_reference: string | null
  full_name: string
  email: string
  phone: string | null
  church_ministry: string | null
  city: string | null
  registration_status: string
  email_status: string
  email_error: string | null
  registered_at: string
  events: { title?: string } | { title?: string }[] | null
}

export default async function RegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string; notice?: string; error?: string }>
}) {
  const { supabase, user, roles } = await requireAnyAdminRole(REGISTRATION_ROLES)
  const params = await searchParams
  const q = sanitiseSearch(params.q)
  const status = isRegistrationStatus(params.status) ? params.status : undefined
  const page = pageNumber(params.page)
  const { notice, error: actionError } = readNotice(params)

  let query = supabase
    .from('event_registrations')
    .select(
      'id,registration_reference,full_name,email,phone,church_ministry,city,registration_status,email_status,email_error,registered_at,events(title)',
      { count: 'exact' },
    )

  if (status) query = query.eq('registration_status', status)
  if (q) {
    query = query.or(
      `full_name.ilike.%${q}%,email.ilike.%${q}%,registration_reference.ilike.%${q}%,phone.ilike.%${q}%,city.ilike.%${q}%`,
    )
  }

  const { data, error, count } = await query
    .order('registered_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)

  const registrations = (data ?? []) as unknown as Registration[]
  const totalPages = count ? Math.max(1, Math.ceil(count / PAGE_SIZE)) : 1
  const filterParams = (next: Record<string, string | undefined>) => {
    const values: Record<string, string> = {}
    if (q) values.q = q
    if (status) values.status = status
    for (const [key, value] of Object.entries(next)) if (value) values[key] = value
    return `/admin/registrations?${new URLSearchParams(values).toString()}`
  }
  const exportHref = `/admin/registrations/export?${new URLSearchParams({
    ...(q ? { q } : {}),
    ...(status ? { status } : {}),
  }).toString()}`

  const eventTitle = (row: Registration) => {
    const event = Array.isArray(row.events) ? row.events[0] : row.events
    return event?.title ?? 'Adullam 2026'
  }

  return (
    <AdminShell section="Registrations" email={user.email} roles={roles}>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase tracking-widest text-primary">Adullam 2026</span>
        <h1 className="text-3xl font-semibold tracking-tight">Registration register</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Search and filter every registration, record attendance and resend confirmation emails. Each participant has a unique reference.
        </p>
      </div>

      {notice && <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
      {actionError && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">{actionError}</p>}
      {error && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          The registration table could not be read. Confirm that the latest database migration has been applied.
        </p>
      )}

      <section className="rounded-xl border border-border bg-background">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border p-5">
          <form method="get" className="flex flex-wrap items-end gap-3" role="search">
            <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
              Search
              <span className="relative">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  name="q"
                  defaultValue={q}
                  placeholder="Name, email or reference"
                  className="h-10 w-64 rounded-md border border-border bg-background pl-9 pr-3 text-sm"
                />
              </span>
            </label>
            {status && <input type="hidden" name="status" value={status} />}
            <button type="submit" className="h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">
              Search
            </button>
            {(q || status) && (
              <Link href="/admin/registrations" className="h-10 rounded-md border border-border px-4 pt-2.5 text-sm font-semibold">
                Clear
              </Link>
            )}
          </form>
          <Link href={exportHref} className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-4 text-sm font-semibold">
            <Download size={16} /> Export CSV
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-3">
          {['all', ...REGISTRATION_STATUSES].map((item) => (
            <Link
              key={item}
              href={filterParams({ status: item === 'all' ? undefined : item, page: undefined })}
              aria-current={(status ?? 'all') === item ? 'page' : undefined}
              className="rounded-md border border-border px-3 py-1.5 text-xs font-semibold capitalize aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
            >
              {item}
            </Link>
          ))}
          <span className="ml-auto text-sm text-muted-foreground">{count === null ? 'Count unavailable' : `${count.toLocaleString('en-GB')} registrations`}</span>
        </div>

        {!error && !registrations.length ? (
          <p className="p-6 text-sm text-muted-foreground">
            {q || status ? 'No registrations match this filter.' : 'No registrations have been recorded yet.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="p-4">Participant</th>
                  <th className="p-4">Reference</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Event</th>
                  <th className="p-4">Registered</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Attendance</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((row) => (
                  <tr key={row.id} className="border-b border-border align-top last:border-0">
                    <td className="p-4">
                      <strong className="block">{row.full_name}</strong>
                      <span className="text-xs text-muted-foreground">{row.city || 'City not provided'}</span>
                      {row.church_ministry && <span className="block text-xs text-muted-foreground">{row.church_ministry}</span>}
                    </td>
                    <td className="p-4">
                      <code className="rounded bg-muted px-2 py-1 text-xs">{row.registration_reference || '—'}</code>
                    </td>
                    <td className="p-4">
                      <a href={`mailto:${row.email}`} className="block break-all text-primary">{row.email}</a>
                      {row.phone && <a href={`tel:${row.phone}`} className="block text-xs text-muted-foreground">{row.phone}</a>}
                    </td>
                    <td className="p-4 text-xs">{eventTitle(row)}</td>
                    <td className="p-4 text-xs">{formatDate(row.registered_at)}</td>
                    <td className="p-4">
                      <span className={`inline-block rounded-full border px-2 py-1 text-[11px] font-semibold ${emailStatusStyles[row.email_status] ?? emailStatusStyles.pending}`}>
                        {row.email_status.replaceAll('_', ' ')}
                      </span>
                      {row.email_error && <p className="mt-1 max-w-56 text-[11px] leading-snug text-muted-foreground">{row.email_error}</p>}
                    </td>
                    <td className="p-4">
                      <form action={updateRegistrationStatus} className="flex flex-col gap-2">
                        <input type="hidden" name="id" value={row.id} />
                        <select name="status" defaultValue={row.registration_status} className="h-9 rounded-md border border-border bg-background px-2 text-xs">
                          {REGISTRATION_STATUSES.map((option) => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                        <button type="submit" className="h-8 rounded-md border border-border px-2 text-xs font-semibold hover:bg-muted">
                          Save status
                        </button>
                      </form>
                    </td>
                    <td className="p-4">
                      <form action={resendRegistrationEmail}>
                        <input type="hidden" name="id" value={row.id} />
                        <button type="submit" className="inline-flex h-8 items-center gap-2 rounded-md border border-border px-2 text-xs font-semibold hover:bg-muted">
                          <MailCheck size={14} /> Resend email
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between gap-4 border-t border-border p-5 text-sm">
          <span>Page {page} of {totalPages}</span>
          <div className="flex gap-4">
            {page > 1 && <Link href={filterParams({ page: String(page - 1) })} className="font-semibold text-primary">Previous</Link>}
            {page < totalPages && <Link href={filterParams({ page: String(page + 1) })} className="font-semibold text-primary">Next</Link>}
          </div>
        </div>
      </section>
    </AdminShell>
  )
}
