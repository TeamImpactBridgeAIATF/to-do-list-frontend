import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { AuthHeader, AuthLayout } from '../components/auth/AuthLayout.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import TextField from '../components/ui/TextField.jsx'
import { Mail } from '../components/ui/icons.js'
import { getEmailError } from '../lib/validation.js'
import { authService } from '../services/authService.js'

export default function ResendVerificationPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email || '')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [alert, setAlert] = useState(null)

  const errors = submitted ? { email: getEmailError(email) } : { email: '' }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    setSubmitted(true)
    setAlert(null)

    const emailError = getEmailError(email)
    if (emailError) {
      document.getElementById('resend-email')?.focus()
      return
    }

    setSubmitting(true)
    try {
      await authService.resendVerification(email.trim())
      setSuccess(true)
      setAlert({
        tone: 'success',
        text: 'If your email is registered and unverified, a new verification link has been sent.',
      })
    } catch (error) {
      setAlert({
        tone: 'error',
        text: error.message || 'Failed to send verification email. Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <AuthLayout>
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-success-50 text-success-700">
          <Mail className="h-6 w-6" aria-hidden="true" />
        </div>

        <AuthHeader
          eyebrow="Email Sent"
          title="Check your email"
          description="If your email is registered and unverified, we've sent you a new verification link."
        />

        <div className="flex flex-col gap-4">
          <p className="text-body-sm text-ink-secondary">
            If you don't see the email, check your spam or junk folder.
          </p>
          <Button onClick={() => navigate('/login')} className="w-full">
            Back to Login
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <AuthHeader
        eyebrow="Resend Verification"
        title="Resend verification email"
        description="Enter your email address and we'll send you a new verification link."
      />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {alert && <Alert tone={alert.tone}>{alert.text}</Alert>}

        <TextField
          id="resend-email"
          label="Email address"
          required
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />

        <Button type="submit" loading={submitting} className="w-full">
          {submitting ? 'Sending...' : 'Send Verification Email'}
        </Button>

        <p className="text-center text-body-sm text-ink-secondary">
          Already verified?{' '}
          <Link to="/login" className="font-medium text-link underline-offset-4 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
