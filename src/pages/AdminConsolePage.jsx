import { useState } from 'react'
import { Link } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import Pagination from '../components/common/Pagination.jsx'
import StatusPill from '../components/common/StatusPill.jsx'
import SystemConfigPanel from '../components/admin/SystemConfigPanel.jsx'
import UserDetailPanel from '../components/admin/UserDetailPanel.jsx'
import { useToast } from '../components/ui/Toast.jsx'
import { BarChart3, Settings, ShieldCheck, Users } from '../components/ui/icons.js'
import { cn } from '../lib/cn.js'
import { useCurrentUser } from '../features/session/useCurrentUser.js'
import { useAdminData } from '../features/admin/useAdminData.js'
import { adminService } from '../services/api/adminService.js'
import { ALL_ROLES, PERMISSION, can, canAssignRole } from '../config/rbacConfig.js'

const TABS = [
  { id: 'overview', label: 'Overview', Icon: BarChart3 },
  { id: 'config', label: 'Configuration', Icon: Settings },
  { id: 'users', label: 'Users', Icon: Users },
]

// Compact admin console: live configuration and a filterable user directory
// with on-demand details from GET /api/admin/users/{id}.
export default function AdminConsolePage() {
  const toast = useToast()
  const { user, loading: roleLoading } = useCurrentUser()
  const [tab, setTab] = useState('config')
  const [selectedUser, setSelectedUser] = useState(null)
  const [search, setSearch] = useState('')
  const admin = useAdminData()
  const role = user?.role

  async function run(label, action) {
    const result = await admin.runUserAction(action)
    if (result.ok) toast.success(label)
    else toast.error('Action failed', result.message)
  }

  if (roleLoading) return <p role="status" className="text-body text-ink-secondary">Loading account…</p>

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-h2 text-ink"><ShieldCheck className="h-6 w-6" aria-hidden="true" /> Admin console</h1>
          <p className="mt-2 text-body text-ink-secondary">Configuration, user directory and system overview.</p>
        </div>
        <Link to="/admin" className="text-body-sm font-semibold text-link hover:underline">Open full admin dashboard →</Link>
      </header>

      <nav aria-label="Console sections" className="flex flex-wrap gap-2 border-b border-line pb-2">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-current={tab === id ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-11 items-center gap-2 rounded-md px-4 text-body-sm font-medium',
              tab === id ? 'bg-primary-50 text-primary-700' : 'text-ink-secondary hover:bg-surface-muted'
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>

      {tab === 'overview' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
            <h2 className="text-h5 text-ink">Users</h2>
            <p className="mt-3 text-body-sm text-ink-secondary">Total: <strong className="tabular-nums text-ink">{admin.stats?.system?.total_users ?? '—'}</strong></p>
            <p className="text-body-sm text-ink-secondary">Verified: {admin.stats?.system?.verified_users ?? '—'}</p>
            <p className="text-body-sm text-ink-secondary">Banned: {admin.stats?.system?.banned_users ?? '—'}</p>
          </section>
          <section className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
            <h2 className="text-h5 text-ink">Content</h2>
            <p className="mt-3 text-body-sm text-ink-secondary">Lists: <strong className="tabular-nums text-ink">{admin.stats?.system?.total_lists ?? '—'}</strong></p>
            <p className="text-body-sm text-ink-secondary">Items: {admin.stats?.system?.total_items ?? '—'}</p>
            <p className="text-body-sm text-ink-secondary">Overdue: {admin.stats?.system?.overdue_items ?? '—'}</p>
          </section>
          <section className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
            <h2 className="text-h5 text-ink">Roles</h2>
            {Object.entries(admin.stats?.roles ?? {}).map(([name, count]) => (
              <p key={name} className="mt-2 text-body-sm capitalize text-ink-secondary">{name}: <strong className="tabular-nums text-ink">{count}</strong></p>
            ))}
          </section>
          <section className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
            <h2 className="text-h5 text-ink">Health</h2>
            <p className="mt-3 text-body-sm text-ink-secondary">
              Public probes: <Link to="/system/health" className="text-link hover:underline">system status</Link>
            </p>
          </section>
        </div>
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
            onSave={async (next) => {
              const result = await admin.saveConfig(next)
              if (result.ok) toast.success('Configuration saved')
              else toast.info('Server response', result.message)
            }}
          />
        </section>
      )}

      {tab === 'users' && (
        <section className="rounded-lg border border-line bg-surface p-6 shadow-elevation-sm">
          {!can(role, PERMISSION.USER_READ) ? (
            <Alert tone="error" title="Access denied">You do not have permission to view users.</Alert>
          ) : (
            <>
              <form
                className="mb-5 flex flex-wrap items-end gap-3"
                onSubmit={(event) => {
                  event.preventDefault()
                  admin.updateFilters({ search })
                }}
              >
                <label className="flex min-w-56 flex-1 flex-col gap-1.5">
                  <span className="text-label font-medium text-ink">Search</span>
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Name or email"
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

              {admin.usersError && <Alert tone="error" className="mb-4">{admin.usersError}</Alert>}
              {selectedUser && <UserDetailPanel userId={selectedUser} onClose={() => setSelectedUser(null)} />}

              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-body-sm">
                  <thead>
                    <tr className="border-b-2 border-line text-left text-caption uppercase tracking-wide text-ink-tertiary">
                      <th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th>
                      <th className="p-3">Status</th><th className="p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {admin.loadingUsers ? (
                      <tr><td colSpan="5" className="p-6 text-center text-ink-secondary">Loading users…</td></tr>
                    ) : admin.users.map((row) => (
                      <tr key={row.id} className="border-b border-line-subtle">
                        <td className="p-3 text-ink">{row.name}</td>
                        <td className="p-3 text-ink-secondary">{row.email}</td>
                        <td className="p-3"><StatusPill tone="info">{row.role}</StatusPill></td>
                        <td className="p-3"><StatusPill tone={row.status === 'banned' ? 'error' : 'ok'}>{row.status}</StatusPill></td>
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
                                {ALL_ROLES.filter((item) => canAssignRole(role, item)).map((item) => <option key={item} value={item}>{item}</option>)}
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
            </>
          )}
        </section>
      )}
    </div>
  )
}
