import { LoginPageClient } from './LoginPageClient'

export const dynamic = 'force-dynamic'

/** Students log in with their NIS, admins with their NIK. No list of names is sent to the page. */
export default function LoginPage() {
  return <LoginPageClient />
}
