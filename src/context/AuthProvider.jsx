import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { AuthContext } from './AuthContext.js'
import { AUTH_ACTIONS, AUTH_STATUS, authReducer, initialAuthState } from './authReducer.js'
import { authService } from '../services/authService.js'

// AuthProvider holds the global sign-in state. Wrap the whole app in it (see App.jsx).
// Any component can then read the state with the useAuth() hook.
export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialAuthState)

  // 1. On page load, look for a saved session. The app shows a loading screen until this finishes.
  useEffect(() => {
    let cancelled = false // protects against updates after the component is removed

    authService
      .getSession()
      .then((session) => {
        if (cancelled) return
        if (session) {
          dispatch({ type: AUTH_ACTIONS.SESSION_RESTORED, user: session.user, expiresAt: session.expiresAt })
        } else {
          dispatch({ type: AUTH_ACTIONS.NO_SESSION })
        }
      })
      .catch((error) => {
        if (cancelled) return
        if (error?.code === 'SESSION_EXPIRED') {
          dispatch({ type: AUTH_ACTIONS.SESSION_EXPIRED })
        } else {
          dispatch({ type: AUTH_ACTIONS.NO_SESSION })
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  // 2. Used when the session runs out while the app is open.
  const expireSession = useCallback(() => {
    // Clear the saved session first, so a refresh cannot bring it back.
    authService.logout().catch(() => {})
    dispatch({ type: AUTH_ACTIONS.SESSION_EXPIRED })
  }, [])

  // 3. While signed in, set a timer for the session's expiry time.
  useEffect(() => {
    if (state.status !== AUTH_STATUS.AUTHENTICATED || state.expiresAt === null) return undefined

    const timeLeft = Math.max(0, state.expiresAt - Date.now())
    const timer = window.setTimeout(expireSession, timeLeft)
    return () => window.clearTimeout(timer)
  }, [state.status, state.expiresAt, expireSession])

  // 4. Log in. If the service rejects the attempt, the error travels back to the login form.
  const signIn = useCallback(async ({ email, password, keepSignedIn }) => {
    const session = await authService.login({ email, password, keepSignedIn })
    dispatch({ type: AUTH_ACTIONS.SIGNED_IN, user: session.user, expiresAt: session.expiresAt })
  }, [])

  // 5. Log out. The local state is cleared even if the service call fails.
  const signOut = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      dispatch({ type: AUTH_ACTIONS.SIGNED_OUT })
    }
  }, [])

  const value = useMemo(
    () => ({
      status: state.status,
      user: state.user,
      expiresAt: state.expiresAt,
      reason: state.reason,
      isAuthenticated: state.status === AUTH_STATUS.AUTHENTICATED,
      signIn,
      signOut,
    }),
    [state, signIn, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
