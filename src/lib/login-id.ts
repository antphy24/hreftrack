/**
 * Shared href.institute logins (href-school project).
 * Everyone signs in with their ID: NIS for students (04.0985.2025), NIK for staff (2024 01 098),
 * SMP001 / TEST01 for the others. Behind it is the login email <login_id>@id.href.institute.
 */
export const LOGIN_DOMAIN = process.env.LOGIN_DOMAIN || 'id.href.institute'

/** What people type -> login ID: lower case, letters/digits only, no leading zeros on numbers. */
export function loginIdOf(typed: string): string {
  const t = String(typed).toLowerCase().replace(/[^a-z0-9]/g, '')
  return /^\d+$/.test(t) ? t.replace(/^0+(?=\d)/, '') : t
}

/** The login email behind an ID. A typed email (contains @) is used as it is. */
export function loginEmailOf(typed: string): string {
  const v = String(typed).trim()
  if (v.includes('@')) return v.toLowerCase()
  return `${loginIdOf(v)}@${LOGIN_DOMAIN}`
}

/** First password after an admin adds or resets someone: their ID, padded to Supabase's 6-character minimum. */
export function startingPassword(typed: string): string {
  return loginIdOf(typed).padEnd(6, '0')
}
