# IBTask authentication: how it works and how to connect the backend

This document explains the Stage 4 authentication system for the IBTask frontend. It is written for developers who are new to React.

## 1. The big picture

```
            +-----------------------------+
 pages ---> |  useAuth()  (hook)          |  read: user, status, isAuthenticated
 (Login,    |  signIn(), signOut()        |  actions
  Dashboard)+--------------|--------------+
                           |
            +--------------v--------------+
            |  AuthProvider  (context)    |  holds the state, runs the timers,
            |  + authReducer (pure rules) |  restores a session on page load
            +--------------|--------------+
                           |
            +--------------v--------------+
            |  authService                |  the ONE entry point to the adapters
            +------+----------------+-----+
                   |                |
      mockAuthAdapter          notConnectedAdapter     <- future: backendAuthAdapter
      (development only)       (real-mode default)
                   |
            sessionStore (localStorage, mock sessions only)
```

Key decisions, explained:

- **Context.** Without it, every page would need its own copy of "who is signed in?". The context keeps one source of truth, and any component can read it with `useAuth()`.
- **Reducer.** The rules for changing state (signed in, signed out, expired) live in a pure function in `authReducer.js`. Keeping them separate from React makes them easy to test, and the unit tests run without a browser.
- **One service entry point.** Pages and the provider never call a backend directly. They call `authService`. Swapping mock for real only changes one file.
- **Guards, not checks inside pages.** `ProtectedRoute` and `GuestRoute` decide access before a page renders. A page never has to ask "am I allowed to be here?".

## 2. Status values

| Status | Meaning | What the app shows |
|---|---|---|
| `loading` | Checking for a saved session | A "Checking your session…" screen. No private content. |
| `authenticated` | A user is signed in | Protected pages. Guest pages redirect away. |
| `unauthenticated` | Nobody is signed in | Guest pages. Protected pages redirect to `/login`. |

The `reason` field explains an unauthenticated state: `signed-out`, `expired`, or `null`. The login page uses it to show a notice.

## 3. Route map

| Route | Guard | Who can see it |
|---|---|---|
| `/` | none | everyone, redirects to `/login` |
| `/login`, `/register`, `/register/:accountType` | `GuestRoute` | signed-out visitors. Signed-in users go to their destination or `/dashboard`. |
| `/check-your-email` | none | everyone (shown after registration) |
| `/dashboard` | `ProtectedRoute` | signed-in users only |
| `/dev/components` | none, development build only | developers |
| anything else | redirects to `/login` | everyone |

After login, the user returns to the page they tried to open. The destination is checked by `src/lib/redirect.js`, so a crafted link cannot send users to another website.

## 4. What is temporary mock functionality

These parts must be replaced or removed before release:

| File | Status | Notes |
|---|---|---|
| `src/services/mockAuthAdapter.js` | **MOCK, development only** | Accepts any credentials. Test triggers such as `+suspended` are for QA. |
| `src/services/sessionStore.js` (for mock sessions) | **MOCK** | Stores the mock session in localStorage. Real sessions must not use this. |
| `src/config/sessionConfig.js` | **PLACEHOLDER** | Session lifetimes are invented until the backend team defines them. |
| `src/pages/DashboardPlaceholderPage.jsx` | **PLACEHOLDER** | The team replaces it with the real dashboard. |
| `ServiceStatusBanner` (Stage 3) | informational | Shows the demo or "not connected" warning. |

The mock adapter is only selected when `VITE_AUTH_MODE=mock` **and** the build is a development build. A production build always uses the not-connected adapter, even if the variable is set.

## 5. Session persistence (mock)

- After a successful mock login, `sessionStore` saves `{ version, user: { email, fullName }, expiresAt }` under the key `ibtask.mock-session`.
- On page load, `AuthProvider` asks `authService.getSession()`. If a valid session exists, the user stays signed in.
- Expired sessions are deleted and treated as signed out with reason `expired`.
- Corrupted data is deleted and treated as signed out.
- If the browser blocks localStorage, the session lives in memory. It then does not survive a refresh, but nothing crashes.

### Why passwords and tokens are never stored
The password is never passed to the session store, and the store only writes the three allowed fields. Anything in localStorage can be read by any JavaScript running on the page, including code injected by a compromised library. A stolen password is far worse than a stolen session, so passwords are never saved. Tokens are the same category of risk, and the real backend should not put them in localStorage either (see section 7).

## 6. Expiry while the app is open

`AuthProvider` sets a timer for the session's expiry time. When it fires, the provider clears the saved session and sets status to unauthenticated with reason `expired`. The protected page then redirects to `/login`, which shows "Your session has expired."

Timers have a maximum length of about 24 days, so session lifetimes must stay below that. `sessionConfig.js` notes this.

## 7. Connecting the real backend later

The backend team has not provided endpoints. Do not invent them in the frontend. Follow these steps when the API exists.

### Step 1: agree the contract with the backend team
Ask for these, in writing:
1. The endpoint, method and request body for: login, register, logout, get current session.
2. The response body for each, and the error format.
3. How the session is kept. The recommended approach is an **HttpOnly, Secure cookie** set by the server. The frontend then never handles the token directly.
4. Whether the frontend needs to send credentials (`credentials: 'include'`) and which origins are allowed (CORS).
5. The session lifetime and whether it renews automatically.
6. The error codes, so they match `src/services/authErrors.js`.

### Step 2: write the real adapter
Create `src/services/backendAuthAdapter.js` with the same four methods as the mock adapter:

```js
// Sketch only. Fill in the real endpoints when the backend team provides them.
export const backendAuthAdapter = {
  async getSession() { /* ask the server who is signed in; return { user, expiresAt } or null */ },
  async login({ email, password, keepSignedIn }) { /* POST credentials; return { user, expiresAt } */ },
  async register(input) { /* POST registration; return { status: 'verification_sent', ... } */ },
  async logout() { /* ask the server to end the session, then clear local state */ },
}
```

Requirements for the adapter:
- Map HTTP errors to `AuthError` codes from `authErrors.js`. Never throw plain strings.
- Map an expired session to `AuthError('SESSION_EXPIRED')` from `getSession`.
- Never store the password or token in localStorage or sessionStorage.
- Use `fetch` with `credentials: 'include'` when the backend uses cookies.

### Step 3: select the real adapter
In `src/services/authService.js`, choose the adapter by mode:

```js
import { backendAuthAdapter } from './backendAuthAdapter.js'
const adapter = AUTH_MODE === 'mock' ? mockAuthAdapter : backendAuthAdapter
```

`AUTH_MODE` is currently `not-connected` for real builds. Change `authConfig.js` to select the backend when the adapter is ready. The pages and `AuthProvider` need no changes.

### Step 4: retire the mock session storage
Once the backend uses cookies, `sessionStore.js` is only needed by the mock adapter. Keep it for development, or delete it together with the mock adapter.

### Step 5: test
Run the unit tests, then the manual checks in section 8, against the real API.

## 8. How to test (manual)

Run `npm run dev`. Set `VITE_AUTH_MODE=mock` in `.env.local` and restart the server.

| Check | Steps | Expected |
|---|---|---|
| Login | `/login`, enter any valid email and an 8+ character password, Log in | Goes to `/dashboard`, shows the name and email |
| Session persists | On `/dashboard`, press F5 | Still on `/dashboard`, with a brief "Checking your session…" screen first |
| Protected route | Log out, then type `/dashboard` in the address bar | Redirected to `/login` |
| Return destination | While signed out, open `/dashboard`, then log in | Lands on `/dashboard` |
| Logout | On `/dashboard`, press Log out, then Log out in the dialog | Goes to `/login` with "You've been logged out successfully."; F5 stays on login |
| Guest route | While signed in, type `/login` | Redirected to `/dashboard` |
| Keep me signed in | Log in with the box ticked, close the tab, reopen | Still signed in |
| Expiry | Use the browser console to set the stored `expiresAt` into the past, then refresh | "Your session has expired." on `/login` |
| Corrupt data | In the console, store `ibtask.mock-session = "{bad"`, then refresh | Shows `/login`, no crash, and the bad data is removed |
| Failed login | Use `maya@example.com` with password `wrongpassword` | "Invalid email or password", no session saved |
| No password stored | After login, inspect `localStorage` | Only `ibtask.mock-session` with email, name and expiry |

Automated tests (no install needed):

```bash
node --test tests/auth-logic.test.mjs tests/auth-session.test.mjs
```

## 9. Known limitations (Stage 4)

- No automatic token renewal. Sessions simply expire.
- No cross-tab sign-out. Signing out in one tab does not sign out other tabs until they reload.
- The dashboard is a placeholder.
- Forgot password, email verification and invitations are later stages.
- The mock session is not secure. It exists only to test the flow.

## 10. File map

| File | Role |
|---|---|
| `src/context/authReducer.js` | Pure state rules and status constants |
| `src/context/AuthContext.js` | The React context object |
| `src/context/AuthProvider.jsx` | Holds the state, restores sessions, runs the expiry timer |
| `src/hooks/useAuth.js` | `useAuth()` for components |
| `src/components/auth/ProtectedRoute.jsx` | Guards private pages |
| `src/components/auth/GuestRoute.jsx` | Guards sign-in and registration pages |
| `src/components/auth/AuthLoading.jsx` | Loading screen during the session check |
| `src/services/authService.js` | Single entry point; choose the adapter here |
| `src/services/mockAuthAdapter.js` | Mock adapter (development only) |
| `src/services/notConnectedAdapter.js` | Real-mode default; no sessions |
| `src/services/sessionStore.js` | Saves the mock session safely |
| `src/config/sessionConfig.js` | Session lifetimes and storage key |
| `src/lib/redirect.js` | Safe return paths after login |
| `src/App.jsx` | Route map with guards |
| `tests/auth-session.test.mjs` | Tests for this stage |
