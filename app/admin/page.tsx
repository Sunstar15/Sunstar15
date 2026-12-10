import Link from 'next/link'
import {
  ArrowRight,
  CalendarDays,
  ClipboardList,
  FileText,
  Images,
  Mail,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import { AdminShell } from '@/components/admin/admin-shell'
import {
  canManageContent,
  canManageRegistrations,
  canModerateCommunity,
  canReadContact,
  canReviewMembers,
  requireAdmin,
} from '@/lib/admin/auth'

export const metadata = { title: 'Administration overview' }

type Metric = { label: string; value: string; note: string; icon: typeof CalendarDays; href?: string }

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ access?: string }> }) {
  const { supabase, user, roles } = await requireAdmin()
  const params = await searchParams
  const memberAccess = canReviewMembers(roles)
  const registrationAccess = canManageRegistrations(roles)
  const contentAccess = canManageContent(roles)
  const contactAccess = canReadContact(roles)
  const moderationAccess = canModerateCommunity(roles)

  const count = async (table: string, filter?: (query: ReturnType<typeof supabase.from> extends never ? never : any) => any) => {
    let query = supabase.from(table).select('id', { count: 'exact', head: true })
    if (filter) query = filter(query)
    const { count: total, error } = await query
    return error ? null : total ?? 0
  }

  const [registrations, attended, newMessages, pendingPrayers, pendingTestimonies, galleryImages, publishedEvents] =
    await Promise.all([
      registrationAccess ? count('event_registrations') : Promise.resolve(null),
      registrationAccess ? count('event_registrations', (q) => q.eq('registration_status', 'attended')) : Promise.resolve(null),
      contactAccess ? count('contact_messages', (q) => q.eq('status', 'new')) : Promise.resolve(null),
      moderationAccess ? count('prayer_requests', (q) => q.eq('moderation_status', 'pending')) : Promise.resolve(null),
      moderationAccess ? count('testimonies', (q) => q.eq('approval_status', 'pending')) : Promise.resolve(null),
      contentAccess ? count('media_gallery', (q) => q.eq('publication_status', 'published')) : Promise.resolve(null),
      contentAccess ? count('events', (q) => q.eq('publication_status', 'published')) : Promise.resolve(null),
    ])

  const metricValue = (value: number | null, allowed: boolean) => (!allowed ? '—' : value === null ? 'Unable to load' : value.toLocaleString('en-GB'))

  const metrics: Metric[] = [
    {
      label: 'Adullam registrations',
      value: metricValue(registrations, registrationAccess),
      note: registrationAccess ? `${attended ?? 0} marked attended` : 'Requires ministry admin',
      icon: ClipboardList,
      href: registrationAccess ? '/admin/registrations' : undefined,
    },
    {
      label: 'New contact messages',
      value: metricValue(newMessages, contactAccess),
      note: contactAccess ? 'Awaiting review' : 'Requires ministry admin',
      icon: Mail,
      href: contactAccess ? '/admin/contact' : undefined,
    },
    {
      label: 'Pending prayer requests',
      value: metricValue(pendingPrayers, moderationAccess),
      note: moderationAccess ? 'Private to prayer staff' : 'Requires moderation role',
      icon: ShieldCheck,
      href: moderationAccess ? '/admin/content#prayer' : undefined,
    },
    {
      label: 'Testimonies awaiting review',
      value: metricValue(pendingTestimonies, moderationAccess),
      note: moderationAccess ? 'Not yet public' : 'Requires moderation role',
      icon: FileText,
      href: moderationAccess ? '/admin/content#testimonies' : undefined,
    },
    {
      label: 'Published gallery items',
      value: metricValue(galleryImages, contentAccess),
      note: contentAccess ? 'Visible on the website' : 'Requires content role',
      icon: Images,
      href: contentAccess ? '/admin/gallery' : undefined,
    },
    {
      label: 'Published events',
      value: metricValue(publishedEvents, contentAccess),
      note: contentAccess ? 'Includes Adullam 2026' : 'Requires content role',
      icon: CalendarDays,
      href: contentAccess ? '/admin/events' : undefined,
    },
  ]

  const quickLinks = [
    { href: '/admin/registrations', label: 'Manage Adullam registrations', description: 'Search, filter, update attendance and export the register.', visible: registrationAccess },
    { href: '/admin/events', label: 'Edit the event calendar', description: 'Update Adullam details, registration status and publication.', visible: contentAccess },
    { href: '/admin/content', label: 'Review submissions', description: 'Approve testimonies, respond to prayer requests and publish messages.', visible: contentAccess || moderationAccess },
    { href: '/admin/contact', label: 'Open the ministry inbox', description: 'Read website messages and mark them as handled.', visible: contactAccess },
    { href: '/admin/members', label: 'Review members', description: 'Browse membership applications and status.', visible: memberAccess },
    { href: '/admin/users', label: 'Assign administrator roles', description: 'Grant or revoke access for existing accounts.', visible: roles.includes('super_admin') },
  ].filter((item) => item.visible)

  return (
    <AdminShell section="Overview" email={user.email} roles={roles}>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase tracking-widest text-primary">Grace Breed International Ministries</span>
        <h1 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">Administration overview</h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Manage the Adullam 2026 registration register, published content and ministry correspondence from one secure workspace.
        </p>
      </div>

      {params.access === 'denied' && (
        <p role="alert" className="rounded-md border border-border bg-muted p-4 text-sm">
          Your account does not have permission to open that section.
        </p>
      )}

      <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(({ label, value, note, icon: Icon, href }) => {
          const body = (
            <>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">{label}</h2>
                <Icon size={20} className="text-primary" aria-hidden="true" />
              </div>
              <div>
                <strong className="text-3xl font-semibold">{value}</strong>
                <p className="text-sm text-muted-foreground">{note}</p>
              </div>
            </>
          )
          return href ? (
            <Link key={label} href={href} className="flex min-h-36 flex-col justify-between gap-5 rounded-xl border border-border bg-background p-5 shadow-sm transition hover:border-primary/40">
              {body}
            </Link>
          ) : (
            <article key={label} className="flex min-h-36 flex-col justify-between gap-5 rounded-xl border border-border bg-background p-5 shadow-sm">
              {body}
            </article>
          )
        })}
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-xl border border-border bg-background p-6">
          <p className="text-sm font-semibold text-primary">QUICK ACTIONS</p>
          <h2 className="mt-2 text-xl font-semibold">Continue the work</h2>
          <div className="mt-5 divide-y divide-border">
            {quickLinks.map((link) => (
              <Link key={link.href} href={link.href} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                <div>
                  <strong className="text-sm">{link.label}</strong>
                  <p className="text-sm text-muted-foreground">{link.description}</p>
                </div>
                <ArrowRight size={17} className="shrink-0 text-primary" />
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <div className="rounded-xl border border-border bg-background p-6">
            <p className="text-sm font-semibold text-primary">YOUR ACCESS</p>
            <h2 className="mt-2 text-xl font-semibold">Assigned roles</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {roles.map((role) => (
                <li key={role} className="rounded-full border border-border px-3 py-1 text-xs font-semibold capitalize">
                  {role.replaceAll('_', ' ')}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Sections outside your role are hidden. Database row-level security enforces the same rules on every request.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-background p-6">
            <p className="text-sm font-semibold text-primary">NEXT GATHERING</p>
            <h2 className="mt-2 text-xl font-semibold">Adullam 2026</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Friday, 11 December 2026 · 6:00 PM to 6:00 AM · National Stadium, Gymnasium, Abuja.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-primary">
              <Link href="/events/adullam-12-hours-prayer-retreat" className="inline-flex items-center gap-1">
                View public page <ArrowRight size={15} />
              </Link>
              {contentAccess && (
                <Link href="/admin/events" className="inline-flex items-center gap-1">
                  Event settings <ArrowRight size={15} />
                </Link>
              )}
            </div>
          </div>
          {memberAccess && (
            <div className="rounded-xl border border-border bg-background p-6">
              <p className="text-sm font-semibold text-primary">MEMBERSHIP</p>
              <h2 className="mt-2 text-xl font-semibold">Community records</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Review the existing membership records and their application status.
              </p>
              <Link href="/admin/members" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                <UsersRound size={16} /> View members <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>
    </AdminShell>
  )
}
