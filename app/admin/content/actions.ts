'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAnyAdminRole, CONTENT_ROLES, MODERATION_ROLES } from '@/lib/admin/auth'

function back(params: Record<string, string>): never {
  redirect(`/admin/content?${new URLSearchParams(params).toString()}`)
}

function clean(value: FormDataEntryValue | null, max = 500) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export async function moderateTestimony(formData: FormData) {
  const { supabase, user } = await requireAnyAdminRole(MODERATION_ROLES)
  const id = clean(formData.get('id'), 64)
  const decision = clean(formData.get('decision'), 10)
  if (!id || !['approved', 'rejected'].includes(decision)) back({ error: 'Invalid testimony decision.' })

  const { error } = await supabase
    .from('testimonies')
    .update({
      approval_status: decision,
      approved_by: decision === 'approved' ? user.id : null,
      published_at: decision === 'approved' ? new Date().toISOString() : null,
    })
    .eq('id', id)

  if (error) back({ error: 'The testimony could not be updated.' })
  revalidatePath('/admin/content')
  back({ notice: decision === 'approved' ? 'Testimony approved for publication.' : 'Testimony rejected.' })
}

export async function updatePrayerStatus(formData: FormData) {
  const { supabase } = await requireAnyAdminRole(MODERATION_ROLES)
  const id = clean(formData.get('id'), 64)
  const status = clean(formData.get('moderation_status'), 20)
  if (!id || !['pending', 'assigned', 'reviewed', 'closed'].includes(status)) back({ error: 'Invalid prayer request status.' })

  const { error } = await supabase.from('prayer_requests').update({ moderation_status: status }).eq('id', id)
  if (error) back({ error: 'The prayer request could not be updated.' })
  revalidatePath('/admin/content')
  back({ notice: `Prayer request marked ${status}.` })
}

export async function createMessage(formData: FormData) {
  const { supabase } = await requireAnyAdminRole(CONTENT_ROLES)
  const title = clean(formData.get('title'), 200)
  const slug = clean(formData.get('slug'), 160).toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
  const videoUrl = clean(formData.get('video_url'), 800)
  const publicationStatus = clean(formData.get('publication_status'), 20)

  if (title.length < 2) back({ error: 'Enter a message title.' })
  if (!slug) back({ error: 'Enter a URL slug for the message.' })
  if (videoUrl && !videoUrl.startsWith('https://')) back({ error: 'Use an https:// link for the video.' })
  if (!['draft', 'published'].includes(publicationStatus)) back({ error: 'Choose a valid publication status.' })

  const { error } = await supabase.from('messages').insert({
    title,
    slug,
    description: clean(formData.get('description'), 4000) || null,
    speaker: clean(formData.get('speaker'), 160) || null,
    video_url: videoUrl || null,
    thumbnail: clean(formData.get('thumbnail'), 500) || null,
    publication_status: publicationStatus,
    published_at: publicationStatus === 'published' ? new Date().toISOString() : null,
  })

  if (error) back({ error: error.code === '23505' ? 'That message slug is already in use.' : 'The message could not be created.' })
  revalidatePath('/admin/content')
  revalidatePath('/messages')
  back({ notice: 'Message created.' })
}

export async function setMessageState(formData: FormData) {
  const { supabase } = await requireAnyAdminRole(CONTENT_ROLES)
  const id = clean(formData.get('id'), 64)
  const status = clean(formData.get('publication_status'), 20)
  if (!id || !['draft', 'published'].includes(status)) back({ error: 'Invalid message state.' })

  const { error } = await supabase
    .from('messages')
    .update({
      publication_status: status,
      published_at: status === 'published' ? new Date().toISOString() : null,
    })
    .eq('id', id)

  if (error) back({ error: 'The message could not be updated.' })
  revalidatePath('/admin/content')
  revalidatePath('/messages')
  back({ notice: status === 'published' ? 'Message published.' : 'Message moved to draft.' })
}
