import { useState } from 'react'
import Button from '../components/ui/Button.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import PasswordField from '../components/ui/PasswordField.jsx'
import { Lock, ShieldCheck, User } from '../components/ui/icons.js'
import { useAuth } from '../hooks/useAuth.js'
import { getConfirmPasswordError, getNewPasswordError, getRequiredPasswordError } from '../lib/validation.js'
import { authService } from '../services/authService.js'
import { useToast } from '../components/ui/Toast.jsx'

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-line py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <dt className="text-body-sm text-ink-secondary">{label}</dt>
      <dd className="break-all text-body-sm font-medium text-ink">{value || 'Not provided'}</dd>
    </div>
  )
}

export default function SettingsSecurityPage() {
  const { user, expiresAt, signOut } = useAuth()
  const toast = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [changingPassword, setChangingPassword] = useState(false)

  const sessionDescription =
    authService.mode === 'backend'
      ? 'Your session is managed by IBTask using a secure, HTTP-only cookie.'
      : 'You are using a development session. Your password is never stored in the session.'
  const sessionExpiry = expiresAt
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(expiresAt)
    : 'Managed by IBTask'

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await signOut()
    } catch {
      toast.error('Could not log out', 'Your session was cleared on this device.')
      setLoggingOut(false)
    }
  }

  function updatePasswordField(field, value) {
    setPasswordForm((current) => ({ ...current, [field]: value }))
    setPasswordErrors((current) => ({ ...current, [field]: '' }))
  }

  async function handlePasswordChange(event) {
    event.preventDefault()

    const errors = {
      currentPassword: getRequiredPasswordError(passwordForm.currentPassword),
      newPassword: getNewPasswordError(passwordForm.newPassword),
      confirmPassword: getConfirmPasswordError(passwordForm.newPassword, passwordForm.confirmPassword),
    }
    setPasswordErrors(errors)

    if (Object.values(errors).some(Boolean)) {
      const firstInvalidField = Object.keys(errors).find((field) => errors[field])
      document.getElementById(`settings-${firstInvalidField}`)?.focus()
      return
    }

    setChangingPassword(true)
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('Password changed', 'Your new password is now active.')
    } catch (error) {
      toast.error('Could not change your password', error?.message ?? 'Please try again.')
    } finally {
      setChangingPassword(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <p className="text-caption font-semibold uppercase tracking-wider text-primary-700">Account</p>
        <h1 className="mt-2 text-h1 text-ink">Settings and security</h1>
        <p className="mt-2 text-body text-ink-secondary">
          Review your account details and the security of your current session.
        </p>
      </header>

      <section aria-labelledby="account-details-heading" className="rounded-lg border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary-700">
            <User className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="account-details-heading" className="text-h4 text-ink">Account details</h2>
            <p className="text-body-sm text-ink-secondary">Your signed-in profile information.</p>
          </div>
        </div>
        <dl className="mt-4">
          <InfoRow label="Name" value={user?.fullName} />
          <InfoRow label="Email address" value={user?.email} />
        </dl>
      </section>

      <section aria-labelledby="security-heading" className="rounded-lg border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-success-bg text-success-text">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="security-heading" className="text-h4 text-ink">Security</h2>
            <p className="text-body-sm text-ink-secondary">Manage access to this account.</p>
          </div>
        </div>

        <div className="mt-5 rounded-md bg-surface-muted p-4">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-ink-secondary" aria-hidden="true" />
            <div>
              <p className="text-label font-semibold text-ink">Current session</p>
              <p className="mt-1 text-body-sm text-ink-secondary">{sessionDescription}</p>
              <p className="mt-2 text-caption text-ink-secondary">Session expiry: {sessionExpiry}</p>
            </div>
          </div>
        </div>

        <form className="mt-6 border-t border-line pt-6" onSubmit={handlePasswordChange} noValidate>
          <div>
            <p className="text-label font-semibold text-ink">Change password</p>
            <p className="mt-1 text-body-sm text-ink-secondary">
              Use your current password to choose a new password with at least 8 characters.
            </p>
          </div>

          <div className="mt-5 grid gap-4">
            <PasswordField
              id="settings-currentPassword"
              label="Current password"
              required
              autoComplete="current-password"
              placeholder="Enter your current password"
              value={passwordForm.currentPassword}
              onChange={(event) => updatePasswordField('currentPassword', event.target.value)}
              error={passwordErrors.currentPassword}
            />
            <PasswordField
              id="settings-newPassword"
              label="New password"
              required
              autoComplete="new-password"
              placeholder="Enter a new password"
              value={passwordForm.newPassword}
              onChange={(event) => updatePasswordField('newPassword', event.target.value)}
              error={passwordErrors.newPassword}
              showStrength
            />
            <PasswordField
              id="settings-confirmPassword"
              label="Confirm new password"
              required
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              value={passwordForm.confirmPassword}
              onChange={(event) => updatePasswordField('confirmPassword', event.target.value)}
              error={passwordErrors.confirmPassword}
            />
          </div>

          <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="secondary" type="button" onClick={() => setConfirmOpen(true)}>
              Log out of this device
            </Button>
            <Button type="submit" loading={changingPassword}>
              Change password
            </Button>
          </div>
        </form>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title="Log out of IBTask?"
        description="You will need to sign in again to access your account."
        confirmLabel="Log out"
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
