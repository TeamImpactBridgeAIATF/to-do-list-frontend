import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import { AuthHeader, AuthLayout } from '../components/auth/AuthLayout.jsx'
import { authService } from '../services/authService.js'
import { getAuthErrorMessage } from '../services/authErrors.js'

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token')?.trim()
  const started = useRef(false)
  const [status, setStatus] = useState(token ? 'verifying' : 'error')
  const [alert, setAlert] = useState(
    token
      ? null
      : {
          tone: 'error',
          text: 'This verification link is invalid or incomplete. Request a new verification email.',
        }
  )

  useEffect(() => {
    if (!token || started.current) return
    started.current = true

    authService
      .verifyEmail({ token })
      .then(() => setStatus('verified'))
      .catch((error) => {
        setStatus('error')
        setAlert(getAuthErrorMessage(error, 'verify'))
      })
  }, [token])

  return (
    <AuthLayout>
      <AuthHeader
        eyebrow="Email verification"
        title={status === 'verified' ? 'Email verified' : status === 'error' ? 'Verification failed' : 'Verifying your email'}
        description={
          status === 'verified'
            ? 'Your email address has been verified. You can now log in to IBTask.'
            : status === 'error'
              ? 'We could not verify your account.'
              : 'Please wait while we verify your email address.'
        }
      />

      {alert && <Alert tone={alert.tone}>{alert.text}</Alert>}

      <Button onClick={() => navigate('/login')} className="w-full">
        {status === 'verified' ? 'Go to login' : 'Back to login'}
      </Button>
    </AuthLayout>
  )
}
