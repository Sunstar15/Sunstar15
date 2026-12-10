'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAnyAdminRole, CONTENT_ROLES } from '@/lib/admin/auth'

function back(params: Record<string, string>): never {
  redirect(`/admin/gallery?${new URLSearchParams(params).toString()}`)
}

function clean(value: FormDataEntryValue | null, max = 500) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function validMediaUrl(value: string) {
  return value.startsWith('/') || value.startsWith('https://')
}

export async function createGalleryItem(formData: FormData) {
  const { supabase, user } = await requireAnyAdminRole(CONTENT_ROLES)
  const title = clean(formData.get('title'), 200)
  const mediaUrl = clean(formData.get('media_url'), 800)
  const mediaType = clean(formData.get('media_type'), 10)
  const publicationStatus = clean(formData.get('publication_status'), 20)

  if (title.length < 2) back({ error: 'Enter a title for the gallery item.' })
  if (!validMediaUrl(mediaUrl)) back({ error: 'Use an https:// URL or a path beginning with / for the media.' })
  if (!['image', 'video'].includes(mediaType)) back({ error: 'Choose image or video.' })
  if (!['draft', 'published'].includes(publicationStatus)) back({ error: 'Choose a valid publication status.' })

  const { error } = await supabase.from('media_gallery').insert({
    title,
    description: clean(formData.get('description'), 2000) || null,
    media_url: mediaUrl,
    media_type: mediaType,
    category: clean(formData.get('category'), 120) || null,
    publication_status: publicationStatus,
    uploaded_by: user.id,
  })

  if (error) back({ error: 'The gallery item could not be created.' })
  revalidatePath('/admin/gallery')
  revalidatePath('/gallery')
  back({ notice: 'Gallery item created.' })
}

export async function setGalleryState(formData: FormData) {
  const { supabase } = await requireAnyAdminRole(CONTENT_ROLES)
  const id = clean(formData.get('id'), 64)
  const publicationStatus = clean(formData.get('publication_status'), 20)
  if (!id || !['draft', 'published'].includes(publicationStatus)) back({ error: 'Invalid gallery item.' })

  const { error } = await supabase.from('media_gallery').update({ publication_status: publicationStatus }).eq('id', id)
  if (error) back({ error: 'The gallery item could not be updated.' })
  revalidatePath('/admin/gallery')
  revalidatePath('/gallery')
  back({ notice: publicationStatus === 'published' ? 'Gallery item published.' : 'Gallery item moved to draft.' })
}

export async function deleteGalleryItem(formData: FormData) {
  const { supabase } = await requireAnyAdminRole(CONTENT_ROLES)
  const id = clean(formData.get('id'), 64)
  if (!id) back({ error: 'Gallery item not found.' })

  const { error } = await supabase.from('media_gallery').delete().eq('id', id)
  if (error) back({ error: 'The gallery item could not be deleted.' })
  revalidatePath('/admin/gallery')
  revalidatePath('/gallery')
  back({ notice: 'Gallery item deleted.' })
}
