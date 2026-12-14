import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { AuthHeader, AuthLayout } from '../components/auth/AuthLayout.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import PasswordField from '../components/ui/PasswordField.jsx'
import { CircleCheck } from '../components/ui/icons.js'
import { getConfirmPasswordError, getNewPasswordError } from '../lib/validation.js'
import { authService } from '../services/authService.js'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [alert, setAlert] = useState(null)

  const errors = submitted
    ? {
        password: getNewPasswordError(password),
        confirmPassword: getConfirmPasswordError(password, confirmPassword),
      }
    : { password: '', confirmPassword: '' }

  if (!token) {
    return (
      <AuthLayout>
        <AuthHeader
          eyebrow="Invalid Link"
          title="Reset link invalid"
          description="The password reset link is missing or invalid."
        />

        <div className="flex flex-col gap-4">
          <Alert tone="error">The password reset link is invalid or has expired.</Alert>
          <Button onClick={() => navigate('/forgot-password')} className="w-full">
            Request New Reset Link
          </Button>
          <Button variant="ghost" onClick={() => navigate('/login')} className="w-full">
            Back to Login
          </Button>
        </div>
      </AuthLayout>
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    setSubmitted(true)
    setAlert(null)

    const passwordError = getNewPasswordError(password)
    const confirmError = getConfirmPasswordError(password, confirmPassword)

    if (passwordError || confirmError) {
      document.getElementById(passwordError ? 'reset-password' : 'reset-confirm-password')?.focus()
      return
    }

    setSubmitting(true)
    try {
      await authService.resetPassword(token, password)
      setSuccess(true)
    } catch (error) {
      setAlert({
        tone: 'error',
        text: error.message || 'Failed to reset password. The link may have expired.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <AuthLayout>
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-success-50 text-success-700">
          <CircleCheck className="h-6 w-6" aria-hidden="true" />
        </div>

        <AuthHeader
          eyebrow="Password Reset"
          title="Password reset successful!"
          description="You can now log in with your new password."
        />

        <div className="flex flex-col gap-4">
          <Button onClick={() => navigate('/login')} className="w-full">
            Continue to Login
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <AuthHeader
        eyebrow="Reset Password"
        title="Set a new password"
        description="Enter your new password below."
      />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {alert && <Alert tone={alert.tone}>{alert.text}</Alert>}

        <PasswordField
          id="reset-password"
          label="New Password"
          required
          showStrength
          autoComplete="new-password"
          placeholder="Enter new password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />

        <PasswordField
          id="reset-confirm-password"
          label="Confirm Password"
          required
          autoComplete="new-password"
          placeholder="Re-enter new password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          error={errors.confirmPassword}
        />

        <Button type="submit" loading={submitting} className="w-full">
          {submitting ? 'Resetting password...' : 'Reset Password'}
        </Button>

        <p className="text-center text-body-sm text-ink-secondary">
          <Link to="/login" className="font-medium text-link underline-offset-4 hover:underline">
            Back to Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
