import Link from 'next/link'
import {
  LayoutDashboard,
  UsersRound,
  CalendarDays,
  LockKeyhole,
  ArrowUpRight,
  ClipboardList,
  FileText,
  Images,
  Mail,
  Users,
  Settings,
} from 'lucide-react'
import { SignOutButton } from '@/components/membership/sign-out-button'
import { SITE } from '@/lib/site'
import { canManageContent, canManageRegistrations, canManageUsers, canModerateCommunity, canReadContact, canReviewMembers } from '@/lib/admin/roles'

type NavItem = { label: string; href: string; icon: typeof LayoutDashboard; visible: boolean }

export function AdminShell({
  children,
  section,
  email,
  roles,
}: {
  children: React.ReactNode
  section: string
  email?: string
  roles: string[]
}) {
  const nav: NavItem[] = [
    { label: 'Overview', href: '/admin', icon: LayoutDashboard, visible: true },
    { label: 'Registrations', href: '/admin/registrations', icon: ClipboardList, visible: canManageRegistrations(roles) },
    { label: 'Events', href: '/admin/events', icon: CalendarDays, visible: canManageContent(roles) },
    { label: 'Content', href: '/admin/content', icon: FileText, visible: canManageContent(roles) || canModerateCommunity(roles) },
    { label: 'Gallery', href: '/admin/gallery', icon: Images, visible: canManageContent(roles) },
    { label: 'Messages', href: '/admin/contact', icon: Mail, visible: canReadContact(roles) },
    { label: 'Members', href: '/admin/members', icon: UsersRound, visible: canReviewMembers(roles) },
    { label: 'Users & roles', href: '/admin/users', icon: Users, visible: canManageUsers(roles) },
    { label: 'Settings', href: '/admin/settings', icon: Settings, visible: true },
  ]

  return (
    <div className="admin-workspace min-h-screen bg-background text-foreground lg:flex">
      <aside className="flex shrink-0 flex-col gap-6 bg-primary p-5 text-primary-foreground lg:min-h-screen lg:w-64" aria-label="Administration navigation">
        <Link href="/" className="logo-panel flex items-center gap-3 rounded-md p-3 text-primary-foreground">
          <img src={SITE.logo} alt={SITE.name} className="h-12 w-auto object-contain" />
        </Link>
        <div className="flex flex-col gap-2">
          <span className="px-3 text-xs font-semibold uppercase tracking-widest">Workspace</span>
          <nav className="flex flex-wrap gap-1 lg:flex-col">
            {nav.filter((item) => item.visible).map(({ label, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={section === label ? 'page' : undefined}
                className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-primary-foreground/10 aria-[current=page]:bg-primary-foreground/15"
              >
                <Icon size={18} /> {label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="mt-auto flex items-start gap-2 text-sm leading-relaxed">
          <LockKeyhole size={16} className="mt-1 shrink-0" /> Access is limited by your assigned role.
        </p>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-background px-6 py-4 lg:px-10">
          <div className="text-sm text-muted-foreground">
            <Link href="/admin">Administration</Link> / <strong className="text-foreground">{section}</strong>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-sm text-muted-foreground">{email}</span>
            <Link href="/" className="flex items-center gap-1 text-sm font-semibold text-primary">
              View website <ArrowUpRight size={15} />
            </Link>
            <SignOutButton />
          </div>
        </header>
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-8 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  )
}
