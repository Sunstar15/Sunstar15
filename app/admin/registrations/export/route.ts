import { NextResponse } from 'next/server'
import { canManageRegistrations, requireAdmin } from '@/lib/admin/auth'
import { csvCell, formatDate, sanitiseSearch } from '@/lib/admin/common'
import { isRegistrationStatus } from '@/lib/validation'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const PAGE_SIZE = 1000
const MAX_ROWS = 20000

export async function GET(request: Request) {
  const { supabase, roles } = await requireAdmin()
  if (!canManageRegistrations(roles)) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  const url = new URL(request.url)
  const q = sanitiseSearch(url.searchParams.get('q') ?? '')
  const statusParam = url.searchParams.get('status')
  const status = isRegistrationStatus(statusParam) ? statusParam : undefined

  const rows: Record<string, unknown>[] = []
  for (let offset = 0; offset < MAX_ROWS; offset += PAGE_SIZE) {
    let query = supabase
      .from('event_registrations')
      .select('registration_reference,full_name,email,phone,church_ministry,city,registration_status,email_status,registered_at,events(title)')
      .order('registered_at', { ascending: false })
      .range(offset, offset + PAGE_SIZE - 1)

    if (status) query = query.eq('registration_status', status)
    if (q) {
      query = query.or(
        `full_name.ilike.%${q}%,email.ilike.%${q}%,registration_reference.ilike.%${q}%,phone.ilike.%${q}%,city.ilike.%${q}%`,
      )
    }

    const { data, error } = await query
    if (error) {
      return new NextResponse('Unable to export registrations.', { status: 500 })
    }
    const batch = (data ?? []) as Record<string, unknown>[]
    rows.push(...batch)
    if (batch.length < PAGE_SIZE) break
  }

  const header = [
    'Reference',
    'Full name',
    'Email',
    'Phone',
    'Church or ministry',
    'City or location',
    'Event',
    'Registration status',
    'Email status',
    'Registered at (Africa/Lagos)',
  ]

  const lines = [header.map(csvCell).join(',')]
  for (const row of rows) {
    const event = Array.isArray(row.events) ? row.events[0] : row.events
    lines.push(
      [
        row.registration_reference,
        row.full_name,
        row.email,
        row.phone,
        row.church_ministry,
        row.city,
        (event as { title?: string } | null)?.title ?? 'Adullam 2026',
        row.registration_status,
        row.email_status,
        formatDate(row.registered_at as string),
      ]
        .map(csvCell)
        .join(','),
    )
  }

  const csv = `\uFEFF${lines.join('\r\n')}\r\n`
  const date = new Date().toISOString().slice(0, 10)
  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="adullam-registrations-${date}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
