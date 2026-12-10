import Link from 'next/link'
import { Mail, Trash2 } from 'lucide-react'
import { AdminShell } from '@/components/admin/admin-shell'
import { formatDate, readNotice, sanitiseSearch } from '@/lib/admin/common'
import { requireAnyAdminRole, CONTACT_ROLES } from '@/lib/admin/auth'
import { deleteContactMessage, setContactStatus } from './actions'

export const metadata = { title: 'Contact messages' }

type ContactMessage = {
  id: string
  full_name: string
  email: string
  phone: string | null
  subject: string
  message: string
  status: string
  created_at: string
}

const STATUSES = ['new', 'read', 'archived'] as const

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; notice?: string; error?: string }>
}) {
  const { supabase, user, roles } = await requireAnyAdminRole(CONTACT_ROLES)
  const params = await searchParams
  const { notice, error: actionError } = readNotice(params)
  const q = sanitiseSearch(params.q)
  const status = STATUSES.includes(params.status as (typeof STATUSES)[number]) ? params.status : undefined

  let query = supabase
    .from('contact_messages')
    .select('id,full_name,email,phone,subject,message,status,created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .limit(200)

  if (status) query = query.eq('status', status)
  if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%,subject.ilike.%${q}%,message.ilike.%${q}%`)

  const { data, error, count } = await query
  const messages = (data ?? []) as ContactMessage[]

  const filterHref = (nextStatus?: string) => {
    const values: Record<string, string> = {}
    if (q) values.q = q
    if (nextStatus) values.status = nextStatus
    return `/admin/contact?${new URLSearchParams(values).toString()}`
  }

  return (
    <AdminShell section="Messages" email={user.email} roles={roles}>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase tracking-widest text-primary">Ministry inbox</span>
        <h1 className="text-3xl font-semibold tracking-tight">Contact messages</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Messages submitted through the public contact form. Reply by email and mark each message as read or archived when handled.
        </p>
      </div>

      {notice && <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
      {actionError && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">{actionError}</p>}
      {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">Messages could not be loaded. Confirm the database migration has been applied.</p>}

      <section className="rounded-xl border border-border bg-background">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border p-5">
          <form method="get" className="flex flex-wrap items-end gap-3" role="search">
            <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">Search
              <input name="q" defaultValue={q} placeholder="Name, email or subject" className="h-10 w-64 rounded-md border border-border bg-background px-3 text-sm" />
            </label>
            {status && <input type="hidden" name="status" value={status} />}
            <button type="submit" className="h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">Search</button>
            {(q || status) && <Link href="/admin/contact" className="h-10 rounded-md border border-border px-4 pt-2.5 text-sm font-semibold">Clear</Link>}
          </form>
          <span className="text-sm text-muted-foreground">{count === null ? 'Count unavailable' : `${count.toLocaleString('en-GB')} messages`}</span>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-border px-5 py-3">
          {['all', ...STATUSES].map((item) => (
            <Link
              key={item}
              href={filterHref(item === 'all' ? undefined : item)}
              aria-current={(status ?? 'all') === item ? 'page' : undefined}
              className="rounded-md border border-border px-3 py-1.5 text-xs font-semibold capitalize aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
            >
              {item}
            </Link>
          ))}
        </div>

        {!error && !messages.length ? (
          <p className="p-6 text-sm text-muted-foreground">{q || status ? 'No messages match this filter.' : 'No contact messages have been received yet.'}</p>
        ) : (
          <div className="divide-y divide-border">
            {messages.map((message) => (
              <article key={message.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{message.subject}</h2>
                    <p className="text-sm text-muted-foreground">
                      {message.full_name} · <a href={`mailto:${message.email}`} className="text-primary">{message.email}</a>
                      {message.phone ? <> · <a href={`tel:${message.phone}`} className="text-primary">{message.phone}</a></> : null}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold capitalize">{message.status}</span>
                    <span className="text-xs text-muted-foreground">{formatDate(message.created_at)}</span>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{message.message}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-semibold hover:bg-muted">
                    <Mail size={13} /> Reply by email
                  </a>
                  {STATUSES.filter((item) => item !== message.status).map((item) => (
                    <form action={setContactStatus} key={item}>
                      <input type="hidden" name="id" value={message.id} />
                      <input type="hidden" name="status" value={item} />
                      <button type="submit" className="h-8 rounded-md border border-border px-3 text-xs font-semibold capitalize hover:bg-muted">Mark {item}</button>
                    </form>
                  ))}
                  <form action={deleteContactMessage}>
                    <input type="hidden" name="id" value={message.id} />
                    <button type="submit" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50">
                      <Trash2 size={13} /> Delete
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AdminShell>
  )
}
