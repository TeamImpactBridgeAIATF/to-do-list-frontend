import { Link } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import StatusPill from '../components/common/StatusPill.jsx'
import { Lock, Mail, User } from '../components/ui/icons.js'
import { useAuth } from '../hooks/useAuth.js'
import { useCurrentUser } from '../features/session/useCurrentUser.js'

// Account information for a regular user. Password changes stay on the
// existing /change-password screen; this page only reads GET /api/auth/me.
export default function ProfilePage() {
  const { user } = useAuth()
  const { user: account, loading, error, refresh } = useCurrentUser()

  const rows = [
    { Icon: User, label: 'Full name', value: account?.name ?? user?.fullName ?? '—' },
    { Icon: Mail, label: 'Email', value: account?.email ?? user?.email ?? '—' },
    { Icon: Lock, label: 'Role', value: <StatusPill tone="info">{account?.role ?? '—'}</StatusPill> },
    {
      Icon: User,
      label: 'Account status',
      value: <StatusPill tone={account?.status === 'banned' ? 'error' : 'ok'}>{account?.status ?? '—'}</StatusPill>,
    },
    {
      Icon: Mail,
      label: 'Email verified',
      value: <StatusPill tone={account?.email_verified ? 'ok' : 'warning'}>{account?.email_verified ? 'Yes' : 'No'}</StatusPill>,
    },
  ]

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-8">
      <header>
        <p className="text-caption font-semibold uppercase tracking-wider text-primary-700">Account</p>
        <h1 className="mt-2 text-h1 text-ink">Profile &amp; settings</h1>
        <p className="mt-2 text-body text-ink-secondary">Your account details and password settings.</p>
      </header>

      {error && (
        <Alert tone="error" title="Could not load your account" className="flex-col">
          <p>{error}</p>
          <button type="button" onClick={refresh} className="mt-3 self-start text-body-sm font-medium text-link hover:underline">
            Try again
          </button>
        </Alert>
      )}

      <section aria-labelledby="account-heading" className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
        <h2 id="account-heading" className="text-h5 text-ink">Account information</h2>
        {loading ? (
          <p role="status" className="mt-4 text-body-sm text-ink-secondary">Loading your details…</p>
        ) : (
          <dl className="mt-5 flex flex-col divide-y divide-line-subtle">
            {rows.map(({ Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <dt className="text-caption uppercase tracking-wide text-ink-tertiary">{label}</dt>
                  <dd className="mt-1 break-words text-body-sm text-ink">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section aria-labelledby="security-heading" className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
        <h2 id="security-heading" className="text-h5 text-ink">Security</h2>
        <p className="mt-2 text-body-sm text-ink-secondary">Update your password to keep your account secure.</p>
        <Link
          to="/change-password"
          className="mt-4 inline-flex min-h-11 items-center rounded-md bg-primary-500 px-4 text-body font-medium text-inverse hover:bg-primary-600"
        >
          Change password
        </Link>
      </section>
    </div>
  )
}
