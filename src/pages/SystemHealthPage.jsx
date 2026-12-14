import { useState } from 'react'
import { Link } from 'react-router'
import Button from '../components/ui/Button.jsx'
import Checkbox from '../components/ui/Checkbox.jsx'
import StatusPill from '../components/common/StatusPill.jsx'
import { Activity, Database, RefreshCw } from '../components/ui/icons.js'
import { useSystemHealth } from '../features/health/useSystemHealth.js'
import { useAuth } from '../hooks/useAuth.js'
import { API_BASE_URL } from '../config/apiConfig.js'

const REFRESH_MS = 30000
const when = (value) => (value ? new Date(value).toLocaleString() : '—')

// Public status screen for the two documented health endpoints.
export default function SystemHealthPage() {
  const { isAuthenticated } = useAuth()
  const [autoRefresh, setAutoRefresh] = useState(false)
  const { api, database, loading, healthy, refresh } = useSystemHealth({
    autoRefreshMs: autoRefresh ? REFRESH_MS : 0,
  })

  const cards = [
    { title: 'API service', path: '/health', Icon: Activity, probe: api },
    { title: 'Database', path: '/health/db', Icon: Database, probe: database },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-800 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-h2 text-inverse">System status</h1>
            <p className="mt-1 text-body-sm text-inverse/85">Live checks of the API and its database connection.</p>
          </div>
          <Button variant="secondary" onClick={refresh} loading={loading}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
        </header>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface p-5 shadow-elevation-md">
          <StatusPill tone={loading ? 'neutral' : healthy ? 'ok' : 'error'}>
            {loading ? 'Checking…' : healthy ? 'All systems operational' : 'Service disruption detected'}
          </StatusPill>
          <p className="break-all font-mono text-caption text-ink-tertiary">Target: {API_BASE_URL}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map(({ title, path, Icon, probe }) => (
            <section key={title} className="flex flex-col rounded-lg bg-surface p-5 shadow-elevation-md">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-md bg-primary-50 text-primary-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-h5 text-ink">{title}</h2>
                  <code className="font-mono text-caption text-ink-tertiary">{path}</code>
                </div>
              </div>
              <div className="flex flex-1 flex-col items-start gap-2">
                <StatusPill tone={probe.state === 'ok' ? 'ok' : probe.state === 'error' ? 'error' : 'neutral'}>
                  {probe.state === 'ok' ? 'Healthy' : probe.state === 'error' ? 'Unavailable' : 'Not checked'}
                </StatusPill>
                <p className="break-words text-body-sm text-ink-secondary">{probe.message || 'No response details yet.'}</p>
              </div>
              <p className="mt-4 border-t border-line-subtle pt-3 text-caption text-ink-tertiary">
                Last checked: {when(probe.checkedAt)}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface p-5 shadow-elevation-md">
          <Checkbox
            checked={autoRefresh}
            onChange={(event) => setAutoRefresh(event.target.checked)}
            label="Check again every 30 seconds"
          />
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="text-body-sm font-semibold text-inverse hover:underline">
            {isAuthenticated ? 'Back to dashboard' : 'Back to sign in'}
          </Link>
        </div>
      </div>
    </div>
  )
}
