import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { SiteHeader } from '@/components/website/site-header'
import { SiteFooter } from '@/components/website/site-footer'
import { getPublicSiteUrl } from '@/lib/env'
import { SITE } from '@/lib/site'
import './globals.css'
import './events.css'
import './brand-refinement.css'
import './adullam.css'

const siteUrl = getPublicSiteUrl()

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: {
    default: 'Grace Breed International Ministries | Abuja, Nigeria',
    template: '%s | Grace Breed International Ministries',
  },
  description:
    'Grace Breed International Ministries is an apostolic and prophetic mandate birthing reformers through prevailing prayer and apostolic alignment. Based in Abuja, Nigeria.',
  keywords: [
    'Grace Breed International Ministries',
    'Adullam 12 Hours Prayer Retreat',
    'prayer retreat Abuja',
    'apostolic ministry Nigeria',
    'prophetic ministry Abuja',
  ],
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: 'Grace Breed International Ministries',
    description: SITE.tagline,
    images: [{ url: SITE.shareImage, alt: SITE.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Grace Breed International Ministries',
    description: SITE.tagline,
    images: [SITE.shareImage],
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f8f7f3',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background"><body className="antialiased"><SiteHeader />{children}<SiteFooter />{process.env.VERCEL === '1' && <Analytics />}</body></html>
}
