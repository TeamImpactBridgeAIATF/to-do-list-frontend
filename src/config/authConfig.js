// Central switches for the authentication screens. Change behaviour here, not inside pages.

// Account-type step (Individual, Business, Medical Professional).
// Enabled by default because the Figma design shows it.
// Set to false if the team removes the step. Registration then uses the Individual type only.
export const ACCOUNT_TYPE_STEP_ENABLED = true

// Auth mode, decided at build time.
//   'not-connected' (default): sign-in and registration return a "not connected" error. No requests are made.
//   'mock': development-only in-memory adapter. Only active when running `npm run dev`.
//   'backend'       : the real server at /api/auth/* (session kept in an HTTP-only cookie).
const requestedMode = import.meta.env.VITE_AUTH_MODE
export const AUTH_MODE =
  import.meta.env.DEV && requestedMode === 'mock'
    ? 'mock'
    : requestedMode === 'backend'
      ? 'backend'
      : 'not-connected'

// Terms and Privacy links are awaiting the official URLs from the team.
// Until both are set, the Terms and Privacy text is shown without links and a notice is displayed.
export const POLICY_LINKS = {
  termsUrl: (import.meta.env.VITE_TERMS_URL ?? '').trim(),
  privacyUrl: (import.meta.env.VITE_PRIVACY_URL ?? '').trim(),
}

export const policyLinksConfigured = Boolean(POLICY_LINKS.termsUrl && POLICY_LINKS.privacyUrl)

