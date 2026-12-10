/**
 * Decodes a PNG QR image and prints the embedded value.
 * Usage: node scripts/decode-qr.mjs path/to/qr.png
 */
import { readFile } from 'node:fs/promises'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'

const file = process.argv[2]
if (!file) {
  console.error('Provide the path to a PNG QR image.')
  process.exit(2)
}

const buffer = await readFile(file)
const png = PNG.sync.read(buffer)
const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)

if (!result?.data) {
  console.error('No QR code could be decoded from the image.')
  process.exit(1)
}

console.log(JSON.stringify({ file, width: png.width, height: png.height, decoded: result.data }, null, 2))
