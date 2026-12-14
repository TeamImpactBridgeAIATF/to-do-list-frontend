import { useState } from 'react'
import { Link } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import Pagination from '../components/common/Pagination.jsx'
import StatusPill from '../components/common/StatusPill.jsx'
import SystemConfigPanel from '../components/admin/SystemConfigPanel.jsx'
import UserDetailPanel from '../components/admin/UserDetailPanel.jsx'
import { useToast } from '../components/ui/Toast.jsx'
import { ShieldCheck, ListTodo, RotateCcw, Trash2 } from '../components/ui/icons.js'
import { cn } from '../lib/cn.js'
import { useCurrentUser } from '../features/session/useCurrentUser.js'
import { useAdminData } from '../features/admin/useAdminData.js'
import { useAdminRecovery } from '../features/admin/useAdminRecovery.js'
import { adminService } from '../services/api/adminService.js'
import { ALL_ROLES, PERMISSION, can, canAssignRole, isAdmin } from '../config/rbacConfig.js'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'users', label: 'User management' },
  { id: 'recovery', label: 'Data recovery' },
  { id: 'config', label: 'System config' },
]

const when = (value) => (value ? new Date(value).toLocaleString() : '—')

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-5 shadow-elevation-sm">
      <p className="text-body-sm text-ink-secondary">{label}</p>
      <p className="mt-1 text-h3 tabular-nums text-ink">{value ?? 0}</p>
      {hint && <p className="mt-1 text-caption text-ink-tertiary">{hint}</p>}
    </div>
  )
}

// Admin home: statistics, user management, data recovery and configuration.
// Every action calls an endpoint documented in Backend_IBL/API_DOCUMENTATION.md.
export default function AdminDashboardPage() {
  const toast = useToast()
  const { user, loading: roleLoading } = useCurrentUser()
  const role = user?.role
  const enabled = isAdmin(role)
  const [tab, setTab] = useState('overview')
  const [selectedUser, setSelectedUser] = useState(null)
  const [search, setSearch] = useState('')
  const [recoveryTab, setRecoveryTab] = useState('users')
  const admin = useAdminData({ enabled })
  const recovery = useAdminRecovery({ enabled })

  async function run(label, action) {
    const result = await admin.runUserAction(action)
    if (result.ok) toast.success(label)
    else toast.error('Action failed', result.message)
  }

  async function saveConfig(next) {
    const result = await admin.saveConfig(next)
    if (result.ok) toast.success('Configuration saved')
    else toast.info('Server response', result.message)
  }

  if (roleLoading) return <p role="status" className="text-body text-ink-secondary">Loading account…</p>
  if (!enabled) {
    return (
      <Alert tone="error" title="Access denied" className="max-w-xl">
        You do not have permission to access the admin dashboard.
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-h2 text-ink"><ShieldCheck className="h-6 w-6" aria-hidden="true" /> Admin dashboard</h1>
          <p className="mt-2 text-body text-ink-secondary">System overview, user management and data recovery.</p>
        </div>
        <Link to="/admin/console" className="text-body-sm font-semibold text-link hover:underline">
          Open admin console →
        </Link>
      </header>

      <nav aria-label="Admin sections" className="flex flex-wrap gap-3 border-b-2 border-line">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            aria-current={tab === item.id ? 'page' : undefined}
            className={cn(
              'relative min-h-12 px-6 text-body font-semibold transition-colors',
              tab === item.id
                ? 'text-primary-700 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary-700'
                : 'text-ink-secondary hover:text-ink hover:bg-surface-muted'
            )}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === 'overview' && (
        <section className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Total users" value={admin.stats?.system?.total_users} hint={`${admin.stats?.system?.verified_users ?? 0} verified`} />
            <Stat label="Total lists" value={admin.stats?.system?.total_lists} />
            <Stat label="Total items" value={admin.stats?.system?.total_items} hint={`${admin.stats?.system?.completed_items ?? 0} completed`} />
            <Stat label="Overdue items" value={admin.stats?.system?.overdue_items} />
          </div>
          <div className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
            <h2 className="text-h5 text-ink">Users by role</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-4">
              {Object.entries(admin.stats?.roles ?? {}).map(([name, count]) => (
                <div key={name}>
                  <p className="text-caption uppercase tracking-wide text-ink-tertiary">{name}</p>
                  <p className="mt-1 text-h5 tabular-nums text-ink">{count}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
            <h2 className="text-h5 text-ink">Service health</h2>
            <p className="mt-2 text-body-sm text-ink-secondary">
              Public probes are on the <Link to="/system/health" className="text-link hover:underline">system status page</Link>.
            </p>
          </div>
        </section>
      )}

      {tab === 'users' && (
        <section className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
          <div className="mb-5 flex flex-wrap items-end gap-3">
            <form
              className="flex flex-1 flex-wrap gap-3"
              onSubmit={(event) => {
                event.preventDefault()
                admin.updateFilters({ search })
              }}
            >
              <label className="flex min-w-56 flex-1 flex-col gap-1.5">
                <span className="text-label font-medium text-ink">Search name or email</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="john@example.com"
                  className="min-h-11 w-full rounded-md border border-line-strong bg-surface px-3.5 text-body focus:border-line-focus focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label font-medium text-ink">Role</span>
                <select
                  value={admin.filters.role}
                  onChange={(event) => admin.updateFilters({ role: event.target.value })}
                  className="min-h-11 rounded-md border border-line-strong bg-surface px-3 text-body"
                >
                  <option value="">All roles</option>
                  {ALL_ROLES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <Button type="submit" variant="secondary">Search</Button>
            </form>
            <label className="flex items-center gap-2 text-body-sm text-ink">
              <input
                type="checkbox"
                checked={admin.filters.includeDeleted}
                onChange={(event) => admin.updateFilters({ includeDeleted: event.target.checked })}
                className="h-5 w-5 accent-primary-500"
              />
              Include deleted
            </label>
          </div>

          {admin.usersError && <Alert tone="error" className="mb-4">{admin.usersError}</Alert>}
          {selectedUser && <UserDetailPanel userId={selectedUser} onClose={() => setSelectedUser(null)} />}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-body-sm">
              <thead>
                <tr className="border-b-2 border-line text-left text-caption uppercase tracking-wide text-ink-tertiary">
                  <th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th>
                  <th className="p-3">Status</th><th className="p-3">Verified</th><th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {admin.loadingUsers ? (
                  <tr><td colSpan="6" className="p-6 text-center text-ink-secondary">Loading users…</td></tr>
                ) : admin.users.length === 0 ? (
                  <tr><td colSpan="6" className="p-6 text-center text-ink-secondary">No users found.</td></tr>
                ) : admin.users.map((row) => (
                  <tr key={row.id} className="border-b border-line-subtle">
                    <td className="p-3 text-ink">{row.name}</td>
                    <td className="p-3 text-ink-secondary">{row.email}</td>
                    <td className="p-3"><StatusPill tone="info">{row.role}</StatusPill></td>
                    <td className="p-3">
                      <StatusPill tone={row.status === 'banned' ? 'error' : row.status === 'active' ? 'ok' : 'warning'}>{row.status}</StatusPill>
                    </td>
                    <td className="p-3"><StatusPill tone={row.emailVerified ? 'ok' : 'warning'}>{row.emailVerified ? 'Yes' : 'No'}</StatusPill></td>
                    <td className="p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button variant="text" size="small" onClick={() => setSelectedUser(row.id)}>View</Button>
                        {can(role, PERMISSION.ROLE_ASSIGN) && row.id !== user.id && (
                          <select
                            aria-label={`Change role for ${row.name}`}
                            value={row.role}
                            disabled={admin.busy}
                            onChange={(event) => run('Role updated', () => adminService.updateRole(row.id, event.target.value))}
                            className="min-h-11 rounded-md border border-line-strong bg-surface px-2 text-body-sm"
                          >
                            {ALL_ROLES.filter((item) => canAssignRole(role, item)).map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                        )}
                        {can(role, PERMISSION.USER_BAN) && row.id !== user.id && (
                          <Button
                            variant="secondary"
                            size="small"
                            disabled={admin.busy}
                            onClick={() => run(
                              row.status === 'banned' ? 'User unbanned' : 'User banned',
                              () => row.status === 'banned'
                                ? adminService.unbanUser(row.id)
                                : adminService.banUser(row.id, 'Banned by administrator')
                            )}
                          >
                            {row.status === 'banned' ? 'Unban' : 'Ban'}
                          </Button>
                        )}
                        {can(role, PERMISSION.USER_DELETE) && row.id !== user.id && (
                          <Button
                            variant="destructive"
                            size="small"
                            disabled={admin.busy}
                            onClick={() => {
                              if (!window.confirm(`Delete ${row.name}? This can be restored later.`)) return
                              run('User deleted', () => adminService.deleteUser(row.id))
                            }}
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={Math.floor(admin.filters.skip / admin.filters.limit) + 1}
            pageSize={admin.filters.limit}
            total={admin.totalUsers}
            disabled={admin.loadingUsers}
            onPageChange={(page) => admin.updateFilters({ skip: (page - 1) * admin.filters.limit })}
          />
        </section>
      )}

      {tab === 'recovery' && (
        <section className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
          <h2 className="text-h5 text-ink">Data recovery</h2>
          <p className="mt-2 text-body-sm text-ink-secondary">Soft-deleted data can be restored later.</p>

          <div className="mt-5 flex gap-3 border-b-2 border-line">
            {['users', 'lists', 'items'].map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setRecoveryTab(kind)}
                className={cn(
                  'relative min-h-12 px-6 text-body font-semibold capitalize transition-colors',
                  recoveryTab === kind
                    ? 'text-primary-700 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary-700'
                    : 'text-ink-secondary hover:text-ink hover:bg-surface-muted'
                )}
              >
                Deleted {kind} ({kind === 'users' ? recovery.users.length : kind === 'lists' ? recovery.lists.length : recovery.items.length})
              </button>
            ))}
          </div>

          {recovery.error && <Alert tone="error" className="mt-4">{recovery.error}</Alert>}
          {recovery.loading && <p role="status" className="mt-4 text-body-sm text-ink-secondary">Loading deleted data…</p>}

          {!recovery.loading && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-body-sm">
                <thead>
                  <tr className="border-b-2 border-line text-left text-caption uppercase tracking-wide text-ink-tertiary">
                    <th className="p-3">{recoveryTab === 'items' ? 'Text' : 'Name'}</th>
                    <th className="p-3">Deleted at</th><th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(recoveryTab === 'users' ? recovery.users : recoveryTab === 'lists' ? recovery.lists : recovery.items).map((row) => (
                    <tr key={row.id} className="border-b border-line-subtle">
                      <td className="p-3 text-ink">{row.name ?? row.text}</td>
                      <td className="p-3 text-ink-secondary">{when(row.deletedAt)}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="secondary"
                            size="small"
                            disabled={recovery.busy || !can(role, PERMISSION.DATA_RESTORE)}
                            onClick={async () => {
                              const result = await (recoveryTab === 'users'
                                ? recovery.restoreUser(row.id)
                                : recoveryTab === 'lists'
                                  ? recovery.restoreList(row.id)
                                  : recovery.restoreItem(row.id))
                              if (result.ok) toast.success('Restored')
                              else toast.error('Could not restore', result.message)
                            }}
                          >
                            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Restore
                          </Button>
                          {can(role, PERMISSION.DATA_PURGE) && (
                            <Button
                              variant="destructive"
                              size="small"
                              disabled={recovery.busy}
                              onClick={async () => {
                                if (!window.confirm('Delete this data? This data cannot be restored.')) return
                                const result = await (recoveryTab === 'users'
                                  ? recovery.purgeUser(row.id)
                                  : recoveryTab === 'lists'
                                    ? recovery.purgeList(row.id)
                                    : recovery.purgeItem(row.id))
                                if (result.ok) toast.success('Data deleted permanently')
                                else toast.error('Could not delete', result.message)
                              }}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete forever
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {((recoveryTab === 'users' && recovery.users.length === 0) ||
                (recoveryTab === 'lists' && recovery.lists.length === 0) ||
                (recoveryTab === 'items' && recovery.items.length === 0)) && (
                <EmptyState icon={ListTodo} title="Nothing here" description="No deleted data of this type." />
              )}
            </div>
          )}
        </section>
      )}

      {tab === 'config' && (
        <section className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
          <SystemConfigPanel
            config={admin.config}
            loading={admin.loadingConfig}
            error={admin.configError}
            notice={admin.configNotice}
            busy={admin.busy}
            canUpdate={can(role, PERMISSION.CONFIG_UPDATE)}
            onSave={saveConfig}
          />
        </section>
      )}

      <div className="flex flex-wrap gap-4 text-body-sm text-ink-secondary">
        <Link to="/system/health" className="text-link hover:underline">System status</Link>
        <Link to="/profile" className="text-link hover:underline">My profile</Link>
      </div>
    </div>
  )
}
