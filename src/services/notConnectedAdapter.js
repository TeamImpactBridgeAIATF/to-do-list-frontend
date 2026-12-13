import { AuthError } from './authErrors.js'

// Real-mode default until the backend team connects the service.
// Makes no network requests and never reports success.
export const notConnectedAdapter = {
  async login() {
    throw new AuthError('NOT_CONNECTED')
  },
  async register() {
    throw new AuthError('NOT_CONNECTED')
  },
}
