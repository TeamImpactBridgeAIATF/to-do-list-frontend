import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import Checkbox from '../components/ui/Checkbox.jsx'
import PasswordField from '../components/ui/PasswordField.jsx'
import TextField from '../components/ui/TextField.jsx'
import { AuthHeader, AuthLayout } from '../components/auth/AuthLayout.jsx'
import { authService } from '../services/authService.js'
import { getAuthErrorMessage } from '../services/authErrors.js'
import { getEmailError, getRequiredPasswordError } from '../lib/validation.js'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [keepSignedIn, setKeepSignedIn] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formAlert, setFormAlert] = useState(null)

  // Field errors appear after the first submit, then update as the user types.
  const errors = submitted
    ? { email: getEmailError(email), password: getRequiredPasswordError(password) }
    : { email: '', password: '' }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    setSubmitted(true)
    setFormAlert(null)

    const next = { email: getEmailError(email), password: getRequiredPasswordError(password) }
    if (next.email || next.password) {
      // Move focus to the first invalid field.
      document.getElementById(next.email ? 'login-email' : 'login-password')?.focus()
      return
    }

    setSubmitting(true)
    try {
      await authService.login({ email: email.trim(), password, keepSignedIn })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setFormAlert(getAuthErrorMessage(error, 'login'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <AuthHeader
        eyebrow="Access your workspace"
        title="Welcome back"
        description="Log in to IBTask and pick up where you left off."
      />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {formAlert && <Alert tone={formAlert.tone}>{formAlert.text}</Alert>}

        <TextField
          id="login-email"
          label="Email address"
          required
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />

        <PasswordField
          id="login-password"
          label="Password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />

        <div className="flex items-center justify-between gap-4">
          <Checkbox
            checked={keepSignedIn}
            onChange={(event) => setKeepSignedIn(event.target.checked)}
            label="Keep me signed in"
          />
          {/* Password recovery is a later stage. The link is shown disabled, not pointing at a route that does not exist yet. */}
          <span
            aria-disabled="true"
            title="Available in a later stage"
            className="shrink-0 cursor-not-allowed text-body-sm font-medium text-link/50"
          >
            Forgot password?
          </span>
        </div>

        <Button type="submit" loading={submitting} className="w-full">
          {submitting ? 'Signing in…' : 'Log in'}
        </Button>

        <p className="text-center text-body-sm text-ink-secondary">
          New to IBTask?{' '}
          <Link to="/register" className="font-medium text-link underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
