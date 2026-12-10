import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env'
import { validateTestimonyInput } from '@/lib/validation'
import { clientIp, rateLimit, sameOrigin } from '@/lib/rate-limit'
import { SITE } from '@/lib/site'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false, message: 'This request could not be verified.' }, { status: 403 })
  const ip = clientIp(request)
  if (!rateLimit(`testimony:ip:${ip}`, 3, 60 * 60 * 1000).allowed) {
    return NextResponse.json({ ok: false, message: 'Too many requests. Please wait before submitting another testimony.' }, { status: 429 })
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Please submit the form again.' }, { status: 400 })
  }
  const body = (payload ?? {}) as Record<string, unknown>
  const validation = validateTestimonyInput({
    fullName: String(body.fullName ?? ''),
    email: String(body.email ?? ''),
    testimony: String(body.testimony ?? ''),
    website: String(body.website ?? ''),
    startedAt: String(body.startedAt ?? ''),
  })
  if (!validation.ok) return NextResponse.json({ ok: false, errors: validation.errors, message: 'Please check the highlighted fields.' }, { status: 422 })

  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json({ ok: false, message: `Online testimony submissions are not available yet. Please email ${SITE.email}.` }, { status: 503 })
  }

  const supabase = createServiceRoleClient()
  const { error } = await supabase.from('testimonies').insert({
    user_id: null,
    full_name: validation.value.fullName,
    testimony: validation.value.testimony,
    approval_status: 'pending',
    approved_by: null,
    published_at: null,
  })
  if (error) {
    console.error('Testimony insert failed', error.code)
    return NextResponse.json({ ok: false, message: 'We could not receive your testimony. Please try again.' }, { status: 500 })
  }
  return NextResponse.json({ ok: true, message: 'Thank you. Your testimony has been received and will be reviewed before any public sharing.' }, { status: 201 })
}
