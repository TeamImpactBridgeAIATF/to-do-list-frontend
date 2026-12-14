// Central HTTP client. Every request to the backend goes through this file.
//
// Assumptions the backend developer must confirm (see docs/BACKEND_INTEGRATION.md):
// The backend (confirmed from its /openapi.json) keeps the session in an HTTP-only cookie.
// Requests therefore send credentials, and the frontend never reads or stores a token.
// Errors use FastAPI's { "detail": ... } format, which readErrorDetails() understands.

// The error type used by BOTH data adapters, so the UI only handles one kind of error.
export class ApiError extends Error {
  constructor(status, code, message) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

const DEFAULT_MESSAGES = {
  NOT_CONFIGURED: 'The backend address is not set. Check VITE_API_BASE_URL.',
  OFFLINE: 'Could not reach the server. Check your connection and try again.',
  UNAUTHENTICATED: 'Your session has ended. Log in again.',
  FORBIDDEN: "You don't have access to that.",
  NOT_FOUND: 'We could not find that.',
  VALIDATION: 'Please check the details and try again.',
  RATE_LIMITED: 'Too many requests. Please wait a moment and try again.',
  SERVER_ERROR: 'The server ran into a problem. Try again shortly.',
  NOT_IMPLEMENTED: 'This feature is not available on the server yet.',
}

function codeForStatus(status) {
  if (status === 401) return 'UNAUTHENTICATED'
  if (status === 403) return 'FORBIDDEN'
  if (status === 404) return 'NOT_FOUND'
  if (status === 400 || status === 422) return 'VALIDATION'
  if (status === 429) return 'RATE_LIMITED'
  if (status === 501) return 'NOT_IMPLEMENTED'
  if (status >= 500) return 'SERVER_ERROR'
  return 'UNKNOWN'
}

async function readBody(response) {
  if (response.status === 204) return null
  try {
    return await response.json()
  } catch {
    return null
  }
}

// FastAPI sends { "detail": "text" } or, for validation errors, { "detail": [{ "msg": "..." }] }.
function formatFastApiDetail(detail) {
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    const messages = detail.map((item) => item?.msg).filter(Boolean)
    return messages.length ? messages.join('. ') : undefined
  }
  return undefined
}

function readErrorDetails(body, status) {
  const code = body?.error?.code ?? codeForStatus(status)
  // Server messages for 401 are technical ("Could not validate credentials"), so show the friendly text.
  const serverMessage = body?.error?.message ?? formatFastApiDetail(body?.detail)
  const message =
    code === 'UNAUTHENTICATED'
      ? DEFAULT_MESSAGES.UNAUTHENTICATED
      : serverMessage ?? DEFAULT_MESSAGES[code] ?? 'Something went wrong. Please try again.'
  return { code, message }
}

// baseUrl: for example "https://api.example.com". fetchImpl lets tests replace the browser's fetch.
export function createApiClient({ baseUrl = '', fetchImpl } = {}) {
  const send = (...args) => (fetchImpl ?? globalThis.fetch)(...args)

  async function request(method, path, body, options = {}) {
    // Empty baseUrl is valid when using Vite proxy (paths start with /api)
    // if (!baseUrl) throw new ApiError(0, 'NOT_CONFIGURED', DEFAULT_MESSAGES.NOT_CONFIGURED)

    const headers = { Accept: 'application/json' }
    if (body !== undefined) headers['Content-Type'] = 'application/json'

    // Query parameters for the documented skip/limit/search/role filters.
    const params = new URLSearchParams()
    Object.entries(options.params ?? {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params.set(key, String(value))
    })
    const query = params.toString()
    const url = `${baseUrl}${path}${query ? `${path.includes('?') ? '&' : '?'}${query}` : ''}`

    let response
    try {
      response = await send(url, {
        method,
        headers,
        credentials: 'include',
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    } catch {
      throw new ApiError(0, 'OFFLINE', DEFAULT_MESSAGES.OFFLINE)
    }

    const data = await readBody(response)
    if (!response.ok) {
      const { code, message } = readErrorDetails(data, response.status)
      throw new ApiError(response.status, code, message)
    }
    return data
  }

  return {
    get: (path, options) => request('GET', path, undefined, options),
    post: (path, body, options) => request('POST', path, body, options),
    put: (path, body, options) => request('PUT', path, body, options),
    patch: (path, body, options) => request('PATCH', path, body, options),
    delete: (path, options) => request('DELETE', path, undefined, options),
  }
}
