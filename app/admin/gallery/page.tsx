import { Plus, Trash2 } from 'lucide-react'
import { AdminShell } from '@/components/admin/admin-shell'
import { formatDate, readNotice } from '@/lib/admin/common'
import { requireAnyAdminRole, CONTENT_ROLES } from '@/lib/admin/auth'
import { createGalleryItem, deleteGalleryItem, setGalleryState } from './actions'

export const metadata = { title: 'Gallery administration' }

type GalleryRow = {
  id: string
  title: string
  description: string | null
  media_url: string
  media_type: string
  category: string | null
  publication_status: string
  created_at: string
}

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const { supabase, user, roles } = await requireAnyAdminRole(CONTENT_ROLES)
  const params = await searchParams
  const { notice, error: actionError } = readNotice(params)
  const { data, error } = await supabase
    .from('media_gallery')
    .select('id,title,description,media_url,media_type,category,publication_status,created_at')
    .order('created_at', { ascending: false })

  const items = (data ?? []) as GalleryRow[]

  return (
    <AdminShell section="Gallery" email={user.email} roles={roles}>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase tracking-widest text-primary">Media library</span>
        <h1 className="text-3xl font-semibold tracking-tight">Gallery</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Manage approved photographs and videos. Only published items are visible on the public gallery.
        </p>
      </div>

      {notice && <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
      {actionError && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">{actionError}</p>}
      {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">Gallery records could not be loaded.</p>}

      <details className="rounded-xl border border-border bg-background">
        <summary className="flex cursor-pointer items-center gap-2 p-5 text-sm font-semibold"><Plus size={17} /> Add a gallery item</summary>
        <form action={createGalleryItem} className="grid gap-4 border-t border-border p-5 md:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs font-semibold">Title
            <input name="title" required maxLength={200} className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">Category
            <input name="category" maxLength={120} placeholder="Worship, Community, Adullam" className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold md:col-span-2">Media URL or path
            <input name="media_url" required maxLength={800} placeholder="/images/choir-1.jpg or https://…" className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">Media type
            <select name="media_type" className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal">
              <option value="image">image</option>
              <option value="video">video</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">Publication status
            <select name="publication_status" className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal">
              <option value="draft">draft</option>
              <option value="published">published</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold md:col-span-2">Description
            <textarea name="description" rows={3} maxLength={2000} className="rounded-md border border-border bg-background px-3 py-2 text-sm font-normal" />
          </label>
          <div className="md:col-span-2">
            <button type="submit" className="h-10 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground">Add gallery item</button>
          </div>
        </form>
      </details>

      {!items.length && !error ? (
        <p className="rounded-xl border border-border bg-background p-6 text-sm text-muted-foreground">No gallery items yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-xl border border-border bg-background">
              <div className="relative h-44 bg-muted">
                {item.media_type === 'image' ? (
                  <img src={item.media_url} alt={item.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">Video: {item.media_url}</div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-semibold capitalize">{item.publication_status}</span>
              </div>
              <div className="flex flex-col gap-2 p-4">
                <div>
                  <h2 className="text-base font-semibold">{item.title}</h2>
                  <p className="text-xs text-muted-foreground">{item.category || 'Uncategorised'} · {item.media_type} · {formatDate(item.created_at)}</p>
                </div>
                {item.description && <p className="line-clamp-3 text-sm text-muted-foreground">{item.description}</p>}
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <form action={setGalleryState}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="publication_status" value={item.publication_status === 'published' ? 'draft' : 'published'} />
                    <button type="submit" className="h-8 rounded-md border border-border px-3 text-xs font-semibold hover:bg-muted">
                      {item.publication_status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                  </form>
                  <form action={deleteGalleryItem}>
                    <input type="hidden" name="id" value={item.id} />
                    <button type="submit" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50">
                      <Trash2 size={13} /> Delete
                    </button>
                  </form>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminShell>
  )
}
