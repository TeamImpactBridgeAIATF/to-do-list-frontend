import { useEffect, useState } from 'react'
import Button from '../ui/Button.jsx'
import StatusPill from '../common/StatusPill.jsx'
import { adminService } from '../../services/api/adminService.js'

const when = (value) => (value ? new Date(value).toLocaleString() : '—')

// GET /api/admin/users/{id}. Fetched on demand: the list row is only a summary.
export default function UserDetailPanel({ userId, onClose }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if (!userId) return undefined
    setLoading(true)
    setError('')
    adminService
      .getUser(userId)
      .then((data) => { if (active) setUser(data) })
      .catch((err) => { if (active) setError(err.message ?? 'Could not load the user.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [userId])

  if (!userId) return null

  return (
    <section aria-label="User details" className="mb-6 rounded-lg border border-line bg-surface-muted p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-h5 text-ink">User details</h3>
        <Button variant="text" size="small" onClick={onClose}>Close</Button>
      </div>

      {loading && <p className="text-body-sm text-ink-secondary">Loading user…</p>}
      {error && <p className="text-body-sm text-error">{error}</p>}

      {!loading && !error && user && (
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-caption uppercase tracking-wide text-ink-tertiary">Name</dt><dd className="mt-1 text-body-sm text-ink">{user.name}</dd></div>
          <div><dt className="text-caption uppercase tracking-wide text-ink-tertiary">Email</dt><dd className="mt-1 break-all text-body-sm text-ink">{user.email}</dd></div>
          <div><dt className="text-caption uppercase tracking-wide text-ink-tertiary">ID</dt><dd className="mt-1 break-all font-mono text-caption text-ink-secondary">{user.id}</dd></div>
          <div><dt className="text-caption uppercase tracking-wide text-ink-tertiary">Email verified</dt><dd className="mt-1"><StatusPill tone={user.emailVerified ? 'ok' : 'warning'}>{user.emailVerified ? 'Yes' : 'No'}</StatusPill></dd></div>
          <div><dt className="text-caption uppercase tracking-wide text-ink-tertiary">Role</dt><dd className="mt-1"><StatusPill tone="info">{user.role}</StatusPill></dd></div>
          <div><dt className="text-caption uppercase tracking-wide text-ink-tertiary">Status</dt><dd className="mt-1"><StatusPill tone={user.status === 'banned' ? 'error' : user.status === 'active' ? 'ok' : 'warning'}>{user.status}</StatusPill></dd></div>
          <div><dt className="text-caption uppercase tracking-wide text-ink-tertiary">Created</dt><dd className="mt-1 text-body-sm text-ink">{when(user.createdAt)}</dd></div>
          <div><dt className="text-caption uppercase tracking-wide text-ink-tertiary">Last updated</dt><dd className="mt-1 text-body-sm text-ink">{when(user.updatedAt)}</dd></div>
          <div><dt className="text-caption uppercase tracking-wide text-ink-tertiary">Deleted</dt><dd className="mt-1 text-body-sm text-ink">{when(user.deletedAt)}</dd></div>
        </dl>
      )}
    </section>
  )
}
