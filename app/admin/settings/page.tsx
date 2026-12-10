import Link from 'next/link'
import { CheckCircle2, CircleAlert, Download, ExternalLink } from 'lucide-react'
import { AdminShell } from '@/components/admin/admin-shell'
import { requireAdmin } from '@/lib/admin/auth'
import { getPublicSiteUrl, getResendConfig, getSupabaseUrl, isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/env'
import { registrationUrl } from '@/lib/qr'
import { ADULLAM_EVENT, SITE } from '@/lib/site'

export const metadata = { title: 'Settings' }

function Status({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border p-4">
      {ok ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-600" /> : <CircleAlert size={20} className="mt-0.5 shrink-0 text-amber-600" />}
      <div>
        <strong className="text-sm">{label}</strong>
        <p className="text-sm leading-relaxed text-muted-foreground">{detail}</p>
      </div>
    </div>
  )
}

export default async function SettingsPage() {
  const { user, roles } = await requireAdmin()
  const supabaseReady = isSupabaseConfigured()
  const serviceReady = isServiceRoleConfigured()
  const email = getResendConfig()
  const siteUrl = getPublicSiteUrl()
  const qrTarget = siteUrl ? registrationUrl(siteUrl) : null

  return (
    <AdminShell section="Settings" email={user.email} roles={roles}>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase tracking-widest text-primary">Deployment</span>
        <h1 className="text-3xl font-semibold tracking-tight">Settings &amp; readiness</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Configuration status for this deployment. Secret values are never displayed here. Set these variables in the hosting provider environment, not in the repository.
        </p>
      </div>

      <section className="grid gap-3 lg:grid-cols-2">
        <Status
          ok={supabaseReady}
          label="Supabase public client"
          detail={supabaseReady ? `Configured for ${getSupabaseUrl()}.` : 'Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).'}
        />
        <Status
          ok={serviceReady}
          label="Supabase service role"
          detail={serviceReady ? 'Server-side registration and public form writes are available.' : 'Set SUPABASE_SERVICE_ROLE_KEY on the server. Never expose it to the browser.'}
        />
        <Status
          ok={email.configured}
          label="Transactional email"
          detail={
            email.configured
              ? `Resend is configured. Registrations notify ${email.notificationEmail}.`
              : 'Set RESEND_API_KEY and RESEND_FROM_EMAIL with a verified sending domain. Until then registrations are stored but emails are marked not configured.'
          }
        />
        <Status
          ok={Boolean(siteUrl)}
          label="Production site URL and QR code"
          detail={
            siteUrl
              ? `Canonical origin: ${siteUrl}. The QR code encodes ${qrTarget}.`
              : 'Set NEXT_PUBLIC_SITE_URL to the deployed https:// origin. The QR endpoint returns 503 on localhost instead of encoding a development URL.'
          }
        />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-background p-6">
          <p className="text-sm font-semibold text-primary">ADULLAM 2026</p>
          <h2 className="mt-2 text-xl font-semibold">{ADULLAM_EVENT.title}</h2>
          <dl className="mt-4 grid gap-3 text-sm">
            <div><dt className="text-muted-foreground">Theme</dt><dd className="font-semibold">{ADULLAM_EVENT.theme}</dd></div>
            <div><dt className="text-muted-foreground">Date and time</dt><dd className="font-semibold">{ADULLAM_EVENT.overnightLabel}</dd></div>
            <div><dt className="text-muted-foreground">Venue</dt><dd className="font-semibold">{ADULLAM_EVENT.address}</dd></div>
            <div><dt className="text-muted-foreground">Ministry email</dt><dd className="font-semibold">{SITE.email}</dd></div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-primary">
            <Link href="/events/adullam-12-hours-prayer-retreat" className="inline-flex items-center gap-1">Public event page <ExternalLink size={14} /></Link>
            <Link href="/admin/events" className="inline-flex items-center gap-1">Edit event <ExternalLink size={14} /></Link>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-background p-6">
          <p className="text-sm font-semibold text-primary">QR CODE</p>
          <h2 className="mt-2 text-xl font-semibold">Registration QR</h2>
          {qrTarget ? (
            <>
              <p className="mt-2 break-all text-sm text-muted-foreground">Encoded URL: <strong className="text-foreground">{qrTarget}</strong></p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href="/api/qr/registration" target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-4 text-sm font-semibold">Open PNG <ExternalLink size={15} /></a>
                <a href="/api/qr/registration?download=1" className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"><Download size={15} /> Download high-resolution PNG</a>
              </div>
            </>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              The QR code is intentionally unavailable until a production URL is configured. Set <code className="rounded bg-muted px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SITE_URL</code> and redeploy.
            </p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-background p-6">
        <p className="text-sm font-semibold text-primary">FIRST ADMINISTRATOR</p>
        <h2 className="mt-2 text-xl font-semibold">Provisioning checklist</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>Create an account in Supabase Authentication (email and password).</li>
          <li>Insert a row in <code className="rounded bg-muted px-1.5 py-0.5 text-xs">public.user_roles</code> with that account UUID and the role <code className="rounded bg-muted px-1.5 py-0.5 text-xs">super_admin</code>.</li>
          <li>Sign in at <Link href="/admin/login" className="font-semibold text-primary">/admin/login</Link>. The first super administrator can then grant roles from this workspace.</li>
        </ol>
        <p className="mt-3 text-sm text-muted-foreground">This page cannot create accounts or bypass Supabase authentication. No credentials are stored in the application.</p>
      </section>
    </AdminShell>
  )
}
