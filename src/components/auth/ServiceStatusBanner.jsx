import Alert from '../ui/Alert.jsx'
import { AUTH_MODE } from '../../config/authConfig.js'

// Shown on every authentication page, so nobody mistakes the interface for a working service.
export default function ServiceStatusBanner() {
  if (AUTH_MODE === 'mock') {
    return (
      <Alert tone="info" title="Demo mode: mock authentication" className="mb-6">
        Nothing is sent to a server and no account is created. To test an outcome, add{' '}
        <code>+suspended</code>, <code>+unverified</code>, <code>+ratelimit</code>, <code>+offline</code> or{' '}
        <code>+server</code> to the email address. A password starting with <code>wrong</code> gives invalid
        credentials.
      </Alert>
    )
  }

  if (AUTH_MODE === 'backend') return null

  return (
    <Alert tone="warning" title="Backend not connected" className="mb-6">
      Sign-in and registration cannot complete in this build. The IBTask service has not been connected yet.
    </Alert>
  )
}
