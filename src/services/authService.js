import { AUTH_MODE } from '../config/authConfig.js'
import { mockAuthAdapter } from './mockAuthAdapter.js'
import { notConnectedAdapter } from './notConnectedAdapter.js'

// The single entry point the pages use.
// No backend endpoints are defined here. When the backend team provides its API, add an adapter
// (for example httpAuthAdapter.js) and select it below. The pages do not change.
const adapter = AUTH_MODE === 'mock' ? mockAuthAdapter : notConnectedAdapter

export const authService = {
  mode: AUTH_MODE,
  login(input) {
    return adapter.login(input)
  },
  register(input) {
    return adapter.register(input)
  },
}
