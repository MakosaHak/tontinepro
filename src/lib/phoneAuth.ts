const AUTH_EMAIL_DOMAIN = "auth.tontinepro.app"

export function normalizePhone(raw: string): string {
  const trimmed = raw.trim()
  const digits = trimmed.replace(/\D/g, "")

  if (!digits) return ""

  if (trimmed.startsWith("+")) {
    return `+${digits}`
  }

  if (digits.startsWith("221") && digits.length >= 12) {
    return `+${digits}`
  }

  if (digits.length === 9) {
    return `+221${digits}`
  }

  return `+${digits}`
}

export function phoneToAuthEmail(phone: string): string {
  const normalized = normalizePhone(phone)
  const digits = normalized.replace(/\D/g, "")
  return `${digits}@${AUTH_EMAIL_DOMAIN}`
}

export function isValidPhone(phone: string): boolean {
  const normalized = normalizePhone(phone)
  return /^\+\d{9,15}$/.test(normalized)
}

export function defaultAvatar(name: string): string {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1a5c3a&color=fff&size=80`
}
