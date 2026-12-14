import { Link } from 'react-router'
import Logo from '../components/ui/Logo.jsx'
import { useAuth } from '../hooks/useAuth.js'

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas px-4 text-center">
      <div className="mx-auto max-w-2xl">
        <Logo width={128} className="mx-auto" />
        <div>
          <p className="text-caption font-semibold uppercase tracking-wider text-primary-700">404</p>
          <h1 className="mt-2 text-h2 text-ink">Page not found</h1>
          <p className="mt-2 text-body text-ink-secondary">The page you were looking for does not exist.</p>
        </div>
        <Link
          to={isAuthenticated ? '/dashboard' : '/login'}
          className="inline-flex min-h-11 items-center rounded-md bg-primary-500 px-5 text-body font-medium text-inverse hover:bg-primary-600"
        >
          {isAuthenticated ? 'Go to dashboard' : 'Go to sign in'}
        </Link>
      </div>
    </div>
  )
}
