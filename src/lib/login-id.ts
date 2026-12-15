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

/**
 * A random first password for a new login, or after a reset: 12 characters without look-alikes (no 0/O, 1/l/I),
 * with at least one capital, one small letter and one digit. Never derived from the NIS or NIK, which other people
 * can know. The person changes it at the Portal on first login.
 */
export function newFirstPassword(length = 12): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const all = upper + lower + digits;
  const pick = (set: string) => {
    // Rejection sampling, so every character is equally likely.
    const limit = 256 - (256 % set.length);
    const b = new Uint8Array(1);
    for (;;) {
      crypto.getRandomValues(b);
      if (b[0] < limit) return set[b[0] % set.length];
    }
  };
  for (;;) {
    let s = '';
    for (let i = 0; i < length; i++) s += pick(all);
    if (/[A-Z]/.test(s) && /[a-z]/.test(s) && /[0-9]/.test(s)) return s;
  }
}

/** The login ID shown to people (e.g. in the account menu), from a login email on the HreF domain; null otherwise. */
export function loginIdFromEmail(email: string | null | undefined): string | null {
  if (!email) return null
  const [id, domain] = email.toLowerCase().split('@')
  return domain === LOGIN_DOMAIN ? id : email
}
