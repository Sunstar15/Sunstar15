/**
 * Verifies that the QR settings used by /api/qr/registration produce a
 * scannable code that decodes back to exactly the requested URL.
 *
 * Usage: node scripts/verify-qr.mjs https://your-production-domain.example/path
 * Localhost and http:// URLs are rejected. Use a production-shaped https URL.
 */
import QRCode from 'qrcode'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'

const target = process.argv[2]
if (!target) {
  console.error('Provide the exact https URL to encode.')
  process.exit(2)
}

let parsed
try {
  parsed = new URL(target)
} catch {
  console.error('The URL is not valid.')
  process.exit(2)
}

const localHosts = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]'])
if (parsed.protocol !== 'https:' || localHosts.has(parsed.hostname) || parsed.hostname.endsWith('.local')) {
  console.error('Use a public https:// URL. Local and insecure origins are not allowed.')
  process.exit(2)
}

const pngBuffer = await QRCode.toBuffer(target, {
  type: 'png',
  width: 1200,
  margin: 4,
  errorCorrectionLevel: 'H',
  color: { dark: '#101f4d', light: '#ffffff' },
})

const png = PNG.sync.read(pngBuffer)
const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)
const decoded = result?.data ?? null

console.log(
  JSON.stringify(
    {
      encodedUrl: target,
      decodedUrl: decoded,
      match: decoded === target,
      imageWidth: png.width,
      imageHeight: png.height,
      pngBytes: pngBuffer.length,
    },
    null,
    2,
  ),
)

if (decoded !== target) {
  console.error('QR verification failed: the decoded value does not match the encoded URL.')
  process.exit(1)
}
