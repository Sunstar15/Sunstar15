import { NextResponse } from 'next/server'
import { getCanonicalOrigin } from '@/lib/env'
import { generateRegistrationQr, qrFilename, registrationUrl } from '@/lib/qr'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const origin = getCanonicalOrigin(request)
  if (!origin) {
    return NextResponse.json(
      {
        ok: false,
        code: 'site_url_not_configured',
        message:
          'A public production site URL is required before the final QR code can be generated. Set NEXT_PUBLIC_SITE_URL to the deployed https:// origin.',
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const target = registrationUrl(origin)
  const png = await generateRegistrationQr(target, 1200)
  const download = new URL(request.url).searchParams.get('download') === '1'

  return new NextResponse(new Uint8Array(png), {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Content-Length': String(png.length),
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      ...(download ? { 'Content-Disposition': `attachment; filename="${qrFilename()}"` } : {}),
      'X-QR-Target': target,
    },
  })
}
