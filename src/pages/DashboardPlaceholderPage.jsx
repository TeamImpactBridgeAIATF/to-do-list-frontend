import { useNavigate } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import { AUTH_MODE } from '../config/authConfig.js'

// Placeholder only. The team builds the real dashboard and replaces this file.
// Reaching this page does not mean a real session exists. No route protection is in place yet (Stage 5).
export default function DashboardPlaceholderPage() {
  const navigate = useNavigate()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas px-6 text-center">
      <p className="text-caption font-semibold uppercase tracking-wider text-primary-700">Dashboard placeholder</p>
      <h1 className="text-h1 text-ink">Dashboard</h1>
      <p className="max-w-md text-body text-ink-secondary">
        The real dashboard is built by the team and will replace this page.
      </p>

      {AUTH_MODE === 'mock' ? (
        <Alert tone="info" title="Demo mode" className="max-w-md text-left">
          A mock sign-in succeeded. No real session was created.
        </Alert>
      ) : (
        <Alert tone="warning" title="Backend not connected" className="max-w-md text-left">
          You reached this page without a real sign-in. No session exists.
        </Alert>
      )}

      <Button variant="secondary" onClick={() => navigate('/login', { replace: true })}>
        Back to login
      </Button>
    </main>
  )
}
