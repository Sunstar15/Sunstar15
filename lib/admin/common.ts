export function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Lagos',
    timeZoneName: 'short',
  })
}

export function formatDay(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

/** Keeps search input safe for a PostgREST `or` filter. */
export function sanitiseSearch(value: string | undefined) {
  if (!value) return ''
  return value.replace(/[,()*%\\"]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)
}

export function readNotice(searchParams: Record<string, string | string[] | undefined>) {
  const notice = typeof searchParams.notice === 'string' ? searchParams.notice : ''
  const error = typeof searchParams.error === 'string' ? searchParams.error : ''
  return { notice, error }
}

export function pageNumber(value: string | string[] | undefined, max = 10000) {
  const raw = Array.isArray(value) ? value[0] : value
  const parsed = Number.parseInt(raw ?? '1', 10)
  if (!Number.isFinite(parsed)) return 1
  return Math.min(max, Math.max(1, parsed))
}

export function csvCell(value: unknown) {
  const text = value === null || value === undefined ? '' : String(value)
  return `"${text.replaceAll('"', '""')}"`
}
