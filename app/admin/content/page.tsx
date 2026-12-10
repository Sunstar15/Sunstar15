import { Check, MessageSquare, Plus, X } from 'lucide-react'
import { AdminShell } from '@/components/admin/admin-shell'
import { formatDate, readNotice } from '@/lib/admin/common'
import { canManageContent, canModerateCommunity, requireAnyAdminRole, CONTENT_ROLES, MODERATION_ROLES } from '@/lib/admin/auth'
import { createMessage, moderateTestimony, setMessageState, updatePrayerStatus } from './actions'

export const metadata = { title: 'Content administration' }

type Testimony = { id: string; full_name: string; testimony: string; approval_status: string; published_at: string | null; created_at: string }
type Prayer = { id: string; full_name: string; request: string; moderation_status: string; created_at: string }
type Message = { id: string; title: string; slug: string; speaker: string | null; publication_status: string; published_at: string | null; created_at: string }

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const { supabase, user, roles } = await requireAnyAdminRole([...CONTENT_ROLES, ...MODERATION_ROLES])
  const params = await searchParams
  const { notice, error: actionError } = readNotice(params)
  const moderationAccess = canModerateCommunity(roles)
  const contentAccess = canManageContent(roles)

  const [testimonyResult, prayerResult, messageResult] = await Promise.all([
    moderationAccess
      ? supabase.from('testimonies').select('id,full_name,testimony,approval_status,published_at,created_at').order('created_at', { ascending: false }).limit(100)
      : Promise.resolve({ data: [], error: null }),
    moderationAccess
      ? supabase.from('prayer_requests').select('id,full_name,request,moderation_status,created_at').order('created_at', { ascending: false }).limit(100)
      : Promise.resolve({ data: [], error: null }),
    contentAccess
      ? supabase.from('messages').select('id,title,slug,speaker,publication_status,published_at,created_at').order('created_at', { ascending: false }).limit(100)
      : Promise.resolve({ data: [], error: null }),
  ])

  const testimonies = (testimonyResult.data ?? []) as Testimony[]
  const prayers = (prayerResult.data ?? []) as Prayer[]
  const messages = (messageResult.data ?? []) as Message[]

  return (
    <AdminShell section="Content" email={user.email} roles={roles}>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase tracking-widest text-primary">Website content</span>
        <h1 className="text-3xl font-semibold tracking-tight">Content &amp; submissions</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Review testimonies, triage private prayer requests and manage the message library. Public pages only show approved or published content.
        </p>
      </div>

      {notice && <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
      {actionError && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">{actionError}</p>}

      {contentAccess && (
        <section id="messages" className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">MESSAGE LIBRARY</p>
            <h2 className="text-2xl font-semibold">Messages</h2>
            <p className="text-sm text-muted-foreground">Published messages are available to the public message library.</p>
          </div>

          <details className="rounded-xl border border-border bg-background">
            <summary className="flex cursor-pointer items-center gap-2 p-5 text-sm font-semibold"><Plus size={17} /> Add a message</summary>
            <form action={createMessage} className="grid gap-4 border-t border-border p-5 md:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs font-semibold">Title
                <input name="title" required maxLength={200} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold">Slug
                <input name="slug" required maxLength={160} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold">Speaker
                <input name="speaker" maxLength={160} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold">Publication status
                <select name="publication_status" className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal">
                  <option value="draft">draft</option>
                  <option value="published">published</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold md:col-span-2">Video URL
                <input name="video_url" maxLength={800} placeholder="https://www.youtube.com/…" className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold md:col-span-2">Thumbnail path or URL
                <input name="thumbnail" maxLength={500} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold md:col-span-2">Description
                <textarea name="description" rows={3} maxLength={4000} className="rounded-md border border-border bg-background px-3 py-2 text-sm font-normal" />
              </label>
              <div className="md:col-span-2">
                <button type="submit" className="h-10 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground">Create message</button>
              </div>
            </form>
          </details>

          {!messages.length ? <p className="rounded-xl border border-border bg-background p-5 text-sm text-muted-foreground">No message records yet.</p> : (
            <div className="overflow-hidden rounded-xl border border-border bg-background">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><th className="p-4">Title</th><th className="p-4">Speaker</th><th className="p-4">Status</th><th className="p-4">Created</th><th className="p-4">Action</th></tr>
                </thead>
                <tbody>
                  {messages.map((message) => (
                    <tr key={message.id} className="border-b border-border last:border-0">
                      <td className="p-4"><strong>{message.title}</strong><span className="block text-xs text-muted-foreground">/messages/{message.slug}</span></td>
                      <td className="p-4">{message.speaker || '—'}</td>
                      <td className="p-4 capitalize">{message.publication_status}</td>
                      <td className="p-4 text-xs">{formatDate(message.created_at)}</td>
                      <td className="p-4">
                        <form action={setMessageState}>
                          <input type="hidden" name="id" value={message.id} />
                          <input type="hidden" name="publication_status" value={message.publication_status === 'published' ? 'draft' : 'published'} />
                          <button type="submit" className="h-8 rounded-md border border-border px-3 text-xs font-semibold hover:bg-muted">
                            {message.publication_status === 'published' ? 'Unpublish' : 'Publish'}
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {moderationAccess && (
        <section id="testimonies" className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">MODERATION QUEUE</p>
            <h2 className="text-2xl font-semibold">Testimonies</h2>
            <p className="text-sm text-muted-foreground">A testimony is public only after approval. Rejected testimonies remain private.</p>
          </div>
          {testimonyResult.error ? <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">Testimonies could not be loaded.</p> : !testimonies.length ? <p className="rounded-xl border border-border bg-background p-5 text-sm text-muted-foreground">No testimony submissions yet.</p> : (
            <div className="grid gap-4 lg:grid-cols-2">
              {testimonies.map((item) => (
                <article key={item.id} className="flex flex-col gap-3 rounded-xl border border-border bg-background p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong>{item.full_name}</strong>
                    <span className="rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold capitalize">{item.approval_status}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{item.testimony}</p>
                  <p className="text-xs text-muted-foreground">Received {formatDate(item.created_at)}</p>
                  <div className="flex flex-wrap gap-2">
                    <form action={moderateTestimony}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="decision" value="approved" />
                      <button type="submit" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800">
                        <Check size={13} /> Approve
                      </button>
                    </form>
                    <form action={moderateTestimony}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="decision" value="rejected" />
                      <button type="submit" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700">
                        <X size={13} /> Reject
                      </button>
                    </form>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {moderationAccess && (
        <section id="prayer" className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">PASTORAL CARE</p>
            <h2 className="text-2xl font-semibold">Prayer requests</h2>
            <p className="text-sm text-muted-foreground">These requests are private to authorised prayer staff. They are never shown on the public website.</p>
          </div>
          {prayerResult.error ? <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">Prayer requests could not be loaded.</p> : !prayers.length ? <p className="rounded-xl border border-border bg-background p-5 text-sm text-muted-foreground">No prayer requests yet.</p> : (
            <div className="flex flex-col gap-3">
              {prayers.map((item) => (
                <article key={item.id} className="rounded-xl border border-border bg-background p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <strong className="inline-flex items-center gap-2"><MessageSquare size={15} /> {item.full_name}</strong>
                    <span className="text-xs text-muted-foreground">{formatDate(item.created_at)}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{item.request}</p>
                  <form action={updatePrayerStatus} className="mt-3 flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={item.id} />
                    <select name="moderation_status" defaultValue={item.moderation_status} className="h-8 rounded-md border border-border bg-background px-2 text-xs">
                      {['pending', 'assigned', 'reviewed', 'closed'].map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                    <button type="submit" className="h-8 rounded-md border border-border px-3 text-xs font-semibold hover:bg-muted">Update status</button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </AdminShell>
  )
}
