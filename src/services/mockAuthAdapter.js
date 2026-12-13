import { AuthError } from './authErrors.js'

// DEVELOPMENT ONLY. Never talks to a server and never creates a real account.
// It lets the sign-in and registration screens be reviewed in each state.
//
// Outcome triggers, added to the email address before the @:
//   +suspended   login: account suspended
//   +unverified  login: email not verified
//   +ratelimit   login and registration: rate limited
//   +offline     login and registration: offline
//   +server      login and registration: server error
//   +duplicate   registration: generic failure (for example, an existing address)
// A password starting with "wrong" gives invalid credentials on login.
// Any other input succeeds.

const DELAY_MS = 700

function triggerFor(email) {
  const match = String(email).toLowerCase().match(/\+([a-z]+)@/)
  return match ? match[1] : null
}

function wait() {
  return new Promise((resolve) => setTimeout(resolve, DELAY_MS))
}

export const mockAuthAdapter = {
  async login({ email, password }) {
    await wait()
    switch (triggerFor(email)) {
      case 'suspended':
        throw new AuthError('SUSPENDED')
      case 'unverified':
        throw new AuthError('UNVERIFIED')
      case 'ratelimit':
        throw new AuthError('RATE_LIMITED')
      case 'offline':
        throw new AuthError('OFFLINE')
      case 'server':
        throw new AuthError('SERVER_ERROR')
      default:
        break
    }
    if (String(password).startsWith('wrong')) throw new AuthError('INVALID_CREDENTIALS')
    return { status: 'signed_in', user: { email, fullName: String(email).split('@')[0] } }
  },

  async register({ email, fullName, accountType }) {
    await wait()
    switch (triggerFor(email)) {
      case 'duplicate':
        throw new AuthError('REGISTRATION_FAILED')
      case 'ratelimit':
        throw new AuthError('RATE_LIMITED')
      case 'offline':
        throw new AuthError('OFFLINE')
      case 'server':
        throw new AuthError('SERVER_ERROR')
      default:
        break
    }
    return { status: 'verification_sent', email, fullName, accountType }
  },
}
