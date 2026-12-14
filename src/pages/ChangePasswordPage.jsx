import { useState } from 'react'
import { useNavigate } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import PasswordField from '../components/ui/PasswordField.jsx'
import { CircleCheck } from '../components/ui/icons.js'
import { getConfirmPasswordError, getNewPasswordError, getRequiredPasswordError } from '../lib/validation.js'
import { authService } from '../services/authService.js'

export default function ChangePasswordPage() {
  const navigate = useNavigate()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [alert, setAlert] = useState(null)

  const errors = submitted
    ? {
        currentPassword: getRequiredPasswordError(currentPassword),
        newPassword: getNewPasswordError(newPassword),
        confirmPassword: getConfirmPasswordError(newPassword, confirmPassword),
      }
    : { currentPassword: '', newPassword: '', confirmPassword: '' }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    setSubmitted(true)
    setAlert(null)

    const currentError = getRequiredPasswordError(currentPassword)
    const newError = getNewPasswordError(newPassword)
    const confirmError = getConfirmPasswordError(newPassword, confirmPassword)

    if (currentError || newError || confirmError) {
      const firstField = currentError ? 'change-current-password' : newError ? 'change-new-password' : 'change-confirm-password'
      document.getElementById(firstField)?.focus()
      return
    }

    setSubmitting(true)
    try {
      await authService.changePassword(currentPassword, newPassword)
      setSuccess(true)
      setTimeout(() => {
        navigate('/dashboard')
      }, 2000)
    } catch (error) {
      setAlert({
        tone: 'error',
        text: error.message || 'Failed to change password. Please check your current password.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-success-50 text-success-700">
          <CircleCheck className="h-6 w-6" aria-hidden="true" />
        </div>

        <div className="mb-8">
          <p className="mb-2 text-label-xs font-medium uppercase tracking-wide text-ink-secondary">Success</p>
          <h1 className="mb-3 text-display-sm font-semibold tracking-tight text-ink">Password changed!</h1>
          <p className="text-body text-ink-secondary">Your password has been updated successfully.</p>
        </div>

        <Alert tone="success">Redirecting to dashboard...</Alert>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-8">
        <p className="mb-2 text-label-xs font-medium uppercase tracking-wide text-ink-secondary">Account Settings</p>
        <h1 className="mb-3 text-display-sm font-semibold tracking-tight text-ink">Change Password</h1>
        <p className="text-body text-ink-secondary">Update your password to keep your account secure.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {alert && <Alert tone={alert.tone}>{alert.text}</Alert>}

        <PasswordField
          id="change-current-password"
          label="Current Password"
          required
          autoComplete="current-password"
          placeholder="Enter current password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          error={errors.currentPassword}
        />

        <PasswordField
          id="change-new-password"
          label="New Password"
          required
          showStrength
          autoComplete="new-password"
          placeholder="Enter new password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          error={errors.newPassword}
        />

        <PasswordField
          id="change-confirm-password"
          label="Confirm New Password"
          required
          autoComplete="new-password"
          placeholder="Re-enter new password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          error={errors.confirmPassword}
        />

        <div className="flex gap-3">
          <Button type="submit" loading={submitting}>
            {submitting ? 'Updating...' : 'Update Password'}
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/dashboard')}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
