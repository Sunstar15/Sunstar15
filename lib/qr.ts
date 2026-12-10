import 'server-only'
import QRCode from 'qrcode'
import { ADULLAM_EVENT } from '@/lib/site'

export function registrationUrl(baseUrl: string) {
  return new URL(ADULLAM_EVENT.path, `${baseUrl.replace(/\/$/, '')}/`).toString()
}

export async function generateRegistrationQr(url: string, width = 1200) {
  return QRCode.toBuffer(url, {
    type: 'png',
    width,
    margin: 4,
    errorCorrectionLevel: 'H',
    color: { dark: '#101f4d', light: '#ffffff' },
  })
}

export function qrFilename() {
  return 'grace-breed-adullam-registration-qr.png'
}
