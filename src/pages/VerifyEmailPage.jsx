import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { AuthHeader, AuthLayout } from '../components/auth/AuthLayout.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import { CircleCheck, CircleX } from '../components/ui/icons.js'
import { authService } from '../services/authService.js'

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('verifying') // verifying, success, error
  const [errorMessage, setErrorMessage] = useState('')
  const token = searchParams.get('token')

  useEffect(() => {
    async function verifyEmail() {
      if (!token) {
        setStatus('error')
        setErrorMessage('Verification link is invalid or missing token.')
        return
      }

      try {
        await authService.verifyEmail(token)
        setStatus('success')
      } catch (error) {
        setStatus('error')
        setErrorMessage(error.message || 'Failed to verify email. The link may have expired.')
      }
    }

    verifyEmail()
  }, [token])

  if (status === 'verifying') {
    return (
      <AuthLayout>
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-700">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-700 border-t-transparent" />
        </div>
        <AuthHeader eyebrow="Email Verification" title="Verifying your email..." description="Please wait" />
      </AuthLayout>
    )
  }

  if (status === 'success') {
    return (
      <AuthLayout>
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-success-50 text-success-700">
          <CircleCheck className="h-6 w-6" aria-hidden="true" />
        </div>

        <AuthHeader
          eyebrow="Email Verified"
          title="Your email is verified!"
          description="You can now log in to your account and start using IBTask."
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
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-error-50 text-error-700">
        <CircleX className="h-6 w-6" aria-hidden="true" />
      </div>

      <AuthHeader eyebrow="Verification Failed" title="Could not verify email" description={errorMessage} />

      <div className="flex flex-col gap-4">
        <Alert tone="error">{errorMessage}</Alert>
        <Button variant="secondary" onClick={() => navigate('/resend-verification')} className="w-full">
          Request New Verification Email
        </Button>
        <Button variant="ghost" onClick={() => navigate('/login')} className="w-full">
          Back to Login
        </Button>
      </div>
    </AuthLayout>
  )
}
