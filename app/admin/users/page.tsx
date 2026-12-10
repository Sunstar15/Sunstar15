import { ShieldPlus } from 'lucide-react'
import { AdminShell } from '@/components/admin/admin-shell'
import { readNotice } from '@/lib/admin/common'
import { requireSuperAdmin } from '@/lib/admin/auth'
import { ADMIN_ROLES } from '@/lib/admin/roles'
import { grantRole, revokeRole } from './actions'

export const metadata = { title: 'Users and roles' }

type RoleRow = { id: string; user_id: string; role: string; created_at: string }
type ProfileRow = { id: string; full_name: string | null; email: string | null }

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const { supabase, user, roles } = await requireSuperAdmin()
  const params = await searchParams
  const { notice, error: actionError } = readNotice(params)

  const [roleResult, profileResult] = await Promise.all([
    supabase.from('user_roles').select('id,user_id,role,created_at').order('created_at', { ascending: true }),
    supabase.from('profiles').select('id,full_name,email').order('created_at', { ascending: false }).limit(1000),
  ])

  const roleRows = (roleResult.data ?? []) as RoleRow[]
  const profiles = (profileResult.data ?? []) as ProfileRow[]
  const profileMap = new Map(profiles.map((profile) => [profile.id, profile]))
  const rolesByUser = new Map<string, RoleRow[]>()
  for (const row of roleRows) {
    const list = rolesByUser.get(row.user_id) ?? []
    list.push(row)
    rolesByUser.set(row.user_id, list)
  }
  const knownUserIds = [...new Set([...roleRows.map((row) => row.user_id), ...profiles.map((profile) => profile.id)])]

  return (
    <AdminShell section="Users & roles" email={user.email} roles={roles}>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold uppercase tracking-widest text-primary">Access control</span>
        <h1 className="text-3xl font-semibold tracking-tight">Users &amp; roles</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Grant administrator roles to existing Supabase accounts. The first super administrator must be provisioned directly in Supabase before this page can be used.
        </p>
      </div>

      {notice && <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
      {actionError && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">{actionError}</p>}
      {roleResult.error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">Role records could not be loaded.</p>}

      <section className="rounded-xl border border-border bg-background p-5">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><ShieldPlus size={18} /> Assign a role</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Use a profile below, or paste the Supabase Auth user UUID for an account without a profile. Roles take effect on the next request.
        </p>
        <form action={grantRole} className="mt-4 grid gap-3 md:grid-cols-[1fr_220px_auto]">
          <label className="flex flex-col gap-1 text-xs font-semibold">Supabase user UUID
            <input name="user_id" required placeholder="00000000-0000-0000-0000-000000000000" className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm font-normal" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">Role
            <select name="role" className="h-10 rounded-md border border-border bg-background px-3 text-sm font-normal">
              {ADMIN_ROLES.map((role) => <option key={role} value={role}>{role.replaceAll('_', ' ')}</option>)}
            </select>
          </label>
          <div className="flex items-end">
            <button type="submit" className="h-10 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground">Grant role</button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-border bg-background">
        <div className="border-b border-border p-5">
          <h2 className="text-lg font-semibold">Accounts and assigned roles</h2>
          <p className="text-sm text-muted-foreground">Only accounts with a profile or an existing role are listed. Auth users without either can be assigned by UUID above.</p>
        </div>
        {!knownUserIds.length ? (
          <p className="p-5 text-sm text-muted-foreground">No accounts are visible yet.</p>
        ) : (
          <div className="divide-y divide-border">
            {knownUserIds.map((userId) => {
              const profile = profileMap.get(userId)
              const userRoleRows = rolesByUser.get(userId) ?? []
              const isSelf = userId === user.id
              return (
                <article key={userId} className="flex flex-col gap-3 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <strong>{profile?.full_name || 'Profile not created'}</strong>
                      <p className="text-sm text-muted-foreground">{profile?.email || 'Email not available'}</p>
                      <code className="mt-1 block break-all text-xs text-muted-foreground">{userId}</code>
                    </div>
                    {isSelf && <span className="rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold">Your account</span>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {userRoleRows.length ? userRoleRows.map((row) => (
                      <span key={row.id} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-semibold capitalize">
                        {row.role.replaceAll('_', ' ')}
                        {!isSelf && (
                          <form action={revokeRole}>
                            <input type="hidden" name="id" value={row.id} />
                            <input type="hidden" name="user_id" value={userId} />
                            <button type="submit" className="text-red-600 hover:underline">remove</button>
                          </form>
                        )}
                      </span>
                    )) : <span className="text-xs text-muted-foreground">No administrator role</span>}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </AdminShell>
  )
}
