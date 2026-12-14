import { Link } from 'react-router'
import { useCurrentUser } from '../../features/session/useCurrentUser.js'
import { ADMIN_ROLES } from '../../config/rbacConfig.js'
import AuthLoading from './AuthLoading.jsx'

// Narrow an already-protected route by role. The server still enforces permissions.
export default function RoleRoute({ children, roles = ADMIN_ROLES }) {
  const { user, loading } = useCurrentUser()

  if (loading) return <AuthLoading />

  if (!roles.includes(user?.role)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-h3 text-ink">Access denied</h1>
        <p className="mt-3 text-body text-ink-secondary">
          You do not have permission to view this page.
        </p>
        <Link to="/dashboard" className="mt-6 inline-flex min-h-11 items-center text-body font-medium text-link hover:underline">
          Back to dashboard
        </Link>
      </div>
    )
  }

  return children
}
