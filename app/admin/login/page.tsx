import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'
import { AdminLoginForm } from '@/components/admin/admin-login-form'
import { SITE } from '@/lib/site'

export const metadata = { title: 'Administrator sign in' }

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ access?: string; config?: string }> }) {
  const params = await searchParams
  return (
    <main className="admin-workspace flex min-h-[70vh] items-center justify-center bg-background px-5 py-16 text-foreground">
      <div className="flex w-full max-w-md flex-col gap-7 rounded-xl border border-border bg-background p-7 shadow-sm sm:p-10">
        <Link href="/" className="logo-panel inline-flex w-fit rounded-md p-3 text-primary-foreground">
          <img src={SITE.logo} alt={SITE.name} className="h-16 w-auto object-contain" />
        </Link>
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-2 text-sm font-semibold text-primary"><ShieldCheck size={17} /> ADMINISTRATION</span>
          <h1 className="text-balance text-3xl font-semibold tracking-tight">Welcome back</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sign in with your authorized Grace Breed account to access the administration workspace.
          </p>
        </div>
        {params.config === 'missing' && (
          <p role="alert" className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
            Supabase is not configured for this deployment. Set NEXT_PUBLIC_SUPABASE_URL and the public anon or publishable key.
          </p>
        )}
        {params.access === 'denied' && (
          <p role="alert" className="rounded-md border border-border p-4 text-sm leading-relaxed">
            This account does not have an administrator role. Contact a super administrator if you need access.
          </p>
        )}
        <AdminLoginForm />
      </div>
    </main>
  )
}
