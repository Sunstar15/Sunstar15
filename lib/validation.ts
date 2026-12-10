export type FieldErrors = Record<string, string>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_PATTERN = /^[+()0-9][+()0-9\s.-]{6,24}$/
const NAME_PATTERN = /^[\p{L}\p{M}'’.\- ]{2,120}$/u

export function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength)
}

export function normaliseEmail(value: unknown) {
  return cleanText(value, 254).toLowerCase()
}

export function validateEmail(email: string) {
  return email.length >= 5 && email.length <= 254 && EMAIL_PATTERN.test(email)
}

export function validatePhone(phone: string) {
  if (!PHONE_PATTERN.test(phone)) return false
  const digits = phone.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15
}

export function validateFullName(name: string) {
  return NAME_PATTERN.test(name)
}

export function validateOptionalText(value: string, maxLength: number) {
  return value.length <= maxLength
}

export type RegistrationInput = {
  fullName: string
  email: string
  phone: string
  church: string
  city: string
  consent: boolean
  website: string
  startedAt: string
}

export type ValidRegistration = {
  fullName: string
  email: string
  phone: string
  church: string | null
  city: string
}

export function validateRegistrationInput(input: RegistrationInput):
  | { ok: true; value: ValidRegistration }
  | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {}
  const fullName = cleanText(input.fullName, 120)
  const email = normaliseEmail(input.email)
  const phone = cleanText(input.phone, 25)
  const church = cleanText(input.church, 160)
  const city = cleanText(input.city, 100)

  if (!validateFullName(fullName)) errors.fullName = 'Enter your full name (2–120 letters).'
  if (!validateEmail(email)) errors.email = 'Enter a valid email address.'
  if (!validatePhone(phone)) errors.phone = 'Enter a valid phone number with 7–15 digits.'
  if (church && !validateOptionalText(church, 160)) errors.church = 'Church or ministry must be 160 characters or fewer.'
  if (city.length < 2) errors.city = 'Enter your city or location.'
  if (!input.consent) errors.consent = 'Please confirm that you agree to the privacy notice.'

  if (input.website.trim()) errors.form = 'Your submission could not be accepted.'
  if (input.startedAt) {
    const started = Number(input.startedAt)
    if (Number.isFinite(started)) {
      const elapsed = Date.now() - started
      if (elapsed < 2500) errors.form = 'Please take a moment to complete the form and try again.'
      if (elapsed > 1000 * 60 * 60 * 24) errors.form = 'This form session has expired. Please refresh the page.'
    }
  }

  if (Object.keys(errors).length) return { ok: false, errors }
  return {
    ok: true,
    value: { fullName, email, phone, church: church || null, city },
  }
}

export type ContactInput = {
  fullName: string
  email: string
  phone: string
  subject: string
  message: string
  website: string
  startedAt: string
}

export function validateContactInput(input: ContactInput):
  | { ok: true; value: Omit<ContactInput, 'website' | 'startedAt'> }
  | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {}
  const fullName = cleanText(input.fullName, 120)
  const email = normaliseEmail(input.email)
  const phone = cleanText(input.phone, 25)
  const subject = cleanText(input.subject, 160)
  const message = cleanText(input.message, 5000)

  if (!validateFullName(fullName)) errors.fullName = 'Enter your full name.'
  if (!validateEmail(email)) errors.email = 'Enter a valid email address.'
  if (phone && !validatePhone(phone)) errors.phone = 'Enter a valid phone number.'
  if (subject.length < 3) errors.subject = 'Enter a subject.'
  if (message.length < 10) errors.message = 'Please write at least 10 characters.'
  if (input.website.trim()) errors.form = 'Your message could not be accepted.'
  if (input.startedAt) {
    const started = Number(input.startedAt)
    if (Number.isFinite(started) && Date.now() - started < 2500) {
      errors.form = 'Please take a moment to complete the form and try again.'
    }
  }

  if (Object.keys(errors).length) return { ok: false, errors }
  return { ok: true, value: { fullName, email, phone, subject, message } }
}

export function validatePrayerInput(input: { fullName: string; email: string; request: string; website: string; startedAt: string }) {
  const errors: FieldErrors = {}
  const fullName = cleanText(input.fullName, 120)
  const email = normaliseEmail(input.email)
  const request = cleanText(input.request, 10000)
  if (!validateFullName(fullName)) errors.fullName = 'Enter your name.'
  if (email && !validateEmail(email)) errors.email = 'Enter a valid email address.'
  if (request.length < 5) errors.request = 'Please share your prayer request.'
  if (input.website.trim()) errors.form = 'Your request could not be accepted.'
  if (input.startedAt) {
    const started = Number(input.startedAt)
    if (Number.isFinite(started) && Date.now() - started < 2000) errors.form = 'Please take a moment and try again.'
  }
  return Object.keys(errors).length
    ? { ok: false as const, errors }
    : { ok: true as const, value: { fullName, email: email || null, request } }
}

export function validateTestimonyInput(input: { fullName: string; email: string; testimony: string; website: string; startedAt: string }) {
  const errors: FieldErrors = {}
  const fullName = cleanText(input.fullName, 120)
  const email = normaliseEmail(input.email)
  const testimony = cleanText(input.testimony, 10000)
  if (!validateFullName(fullName)) errors.fullName = 'Enter your name.'
  if (email && !validateEmail(email)) errors.email = 'Enter a valid email address.'
  if (testimony.length < 20) errors.testimony = 'Please share at least 20 characters.'
  if (input.website.trim()) errors.form = 'Your testimony could not be accepted.'
  if (input.startedAt) {
    const started = Number(input.startedAt)
    if (Number.isFinite(started) && Date.now() - started < 2000) errors.form = 'Please take a moment and try again.'
  }
  return Object.keys(errors).length
    ? { ok: false as const, errors }
    : { ok: true as const, value: { fullName, email: email || null, testimony } }
}

export function validateNewsletterEmail(input: { email: string; website: string }) {
  const email = normaliseEmail(input.email)
  if (input.website.trim()) return { ok: false as const, error: 'Subscription could not be accepted.' }
  if (!validateEmail(email)) return { ok: false as const, error: 'Enter a valid email address.' }
  return { ok: true as const, value: email }
}

export const REGISTRATION_STATUSES = ['registered', 'attended', 'cancelled'] as const
export type RegistrationStatus = (typeof REGISTRATION_STATUSES)[number]

export function isRegistrationStatus(value: unknown): value is RegistrationStatus {
  return typeof value === 'string' && (REGISTRATION_STATUSES as readonly string[]).includes(value)
}
