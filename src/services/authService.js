import { AUTH_MODE } from '../config/authConfig.js'
import { API_BASE_URL } from '../config/apiConfig.js'
import { createApiClient } from './api/apiClient.js'
import { createBackendAuthAdapter } from './backendAuthAdapter.js'
import { mockAuthAdapter } from './mockAuthAdapter.js'
import { notConnectedAdapter } from './notConnectedAdapter.js'

// The single entry point the rest of the app uses for authentication.
//
// Every adapter must provide these methods (the "adapter contract"):
//   getSession()          -> { user, expiresAt } or null. Throws AuthError('SESSION_EXPIRED') if expired.
//   login({ email, password, keepSignedIn }) -> { user, expiresAt }. Throws AuthError with a code.
//   register({ ... })     -> { status: 'verification_sent', ... }. Never creates a session.
//   logout()              -> clears the local session.
//
// Today the adapter is chosen by AUTH_MODE (see config/authConfig.js). When the backend exists, add a
// real adapter and select it here. The pages and AuthProvider do not need to change.
// Full steps are in docs/AUTHENTICATION.md.
const adapter =
  AUTH_MODE === 'mock'
    ? mockAuthAdapter
    : AUTH_MODE === 'backend'
      ? createBackendAuthAdapter(createApiClient({ baseUrl: API_BASE_URL }))
      : notConnectedAdapter

console.log('[IBTask Auth Debug]', {
  mode: AUTH_MODE,
  apiBaseUrl: API_BASE_URL,
  adapter: adapter.constructor?.name,
})

export const authService = {
  mode: AUTH_MODE,
  getSession() {
    return adapter.getSession()
  },
  login(input) {
    return adapter.login(input)
  },
  register(input) {
    return adapter.register(input)
  },
  logout() {
    return adapter.logout()
  },
  verifyEmail(token) {
    return adapter.verifyEmail(token)
  },
  resendVerification(email) {
    return adapter.resendVerification(email)
  },
  forgotPassword(email) {
    return adapter.forgotPassword(email)
  },
  resetPassword(token, newPassword) {
    return adapter.resetPassword(token, newPassword)
  },
  changePassword(currentPassword, newPassword) {
    return adapter.changePassword(currentPassword, newPassword)
  },
}
