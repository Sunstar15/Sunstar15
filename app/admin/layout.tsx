import type { ReactNode } from 'react'

// Administrative screens depend on the signed-in session and must never be
// prerendered or cached at build time.
export const dynamic = 'force-dynamic'

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children
}
