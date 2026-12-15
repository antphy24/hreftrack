import { Key } from 'lucide-react'

/**
 * Passwords are reset in the Portal (one login for every HreF app). Opens the person in the Portal's People area;
 * only Portal admins can use it.
 */
export function PasswordInPortal({ nis, studentName }: { nis: string | null, studentName: string }) {
  const href = `https://href.institute/admin/people${nis ? `?q=${encodeURIComponent(nis)}` : ''}`
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      title={`Reset ${studentName}'s password in the Portal`}
      aria-label={`Reset ${studentName}'s password in the Portal`}
      className="rounded-md p-2 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
    >
      <Key className="w-4 h-4" />
    </a>
  )
}
