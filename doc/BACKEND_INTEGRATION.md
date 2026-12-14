# Backend integration

This describes how the frontend connects to the IBList backend (its server describes itself in `/openapi.json`).
Everything below was taken from that description. Items marked **Assumed** are not documented by the server and must be confirmed.

## 1. How the connection works

- **Development:** the browser calls `http://localhost:5173/api/...`. Vite (the development server) forwards each `/api` request to `BACKEND_ORIGIN`. The browser therefore sees one site, so the session cookie is stored and sent normally.
- **Sign-in:** the server sets an HTTP-only session cookie on login. The frontend never reads or stores a token.
- **Production:** not configured yet. See section 5.

## 2. Settings

| Setting | Development value | Purpose |
|---|---|---|
| `VITE_AUTH_MODE` | `backend` | Use the real sign-in |
| `VITE_DATA_MODE` | `api` | Use the real lists and items |
| `VITE_API_BASE_URL` | `http://localhost:5173` | Where the browser sends requests (the Vite proxy) |
| `BACKEND_ORIGIN` | `http://41.78.80.126:8001` | Where Vite forwards requests |

## 3. Endpoints used

**Authentication**

| Purpose | Request | Response used |
|---|---|---|
| Register | `POST /api/auth/register` `{name, email, password}` | sent; the frontend then shows "Check your email" |
| Log in | `POST /api/auth/login` `{email, password}` | `TokenResponse`: `email`, `name`, `user_id`, `role` (session cookie set) |
| Verify email | `POST /api/auth/verify-email` `{token}` | message |
| Who am I | `GET /api/auth/me` | `UserResponse`: `email`, `name` |
| Change password | `POST /api/auth/change-password` `{current_password, new_password}` | message |
| Log out | `POST /api/auth/logout` | none |

**Lists and items**

| Purpose | Request | Response used |
|---|---|---|
| All lists | `GET /api/lists` | array of `ListResponse` |
| One list with items | `GET /api/lists/{list_id}` | `ListDetailResponse` (includes `items`) |
| Create list | `POST /api/lists` `{name}` | `ListResponse` |
| Rename list | `PUT /api/lists/{list_id}` `{name}` | `ListResponse` |
| Delete list | `DELETE /api/lists/{list_id}` | none |
| Items in a list | `GET /api/lists/{list_id}/items` | `ItemListResponse`: `items`, `total_count`, `done_count`, `pending_count` |
| Create item | `POST /api/lists/{list_id}/items` `{text}` | `ItemResponse` |
| Update item | `PUT /api/lists/{list_id}/items/{item_id}` `{text?, is_done?}` | `ItemResponse` |
| Delete item | `DELETE /api/lists/{list_id}/items/{item_id}` | none |

Not used yet: toggle (`PATCH .../toggle`), reorder, due dates and password reset endpoints, and everything under `/api/admin`.

## 4. Errors

The server returns errors as `{"detail": "..."}`. Validation errors return `{"detail": [{"msg": "..."}]}`. The frontend joins those messages.

**Assumed:** the mapping from HTTP status to sign-in messages in `src/services/backendAuthAdapter.js`:

| Situation | Assumed rule | Confirm with the backend |
|---|---|---|
| Wrong email or password | status 401 | which status the server returns |
| Unverified email | status 403, message mentions "verify" | the exact status and wording |
| Suspended account | any other 403 | the exact status and wording |
| Email already registered | any failed registration | whether the server reveals this (the frontend shows a generic message) |

## 5. Known gaps and risks

1. **Registration does not send the account type.** The server's `RegisterRequest` has no field for it. Confirm whether Individual, Business and Medical Professional should be stored, and how.
2. **Counts need one request per list.** `ListResponse` includes only `open_items_count`, so the dashboard fetches each list's items to show done counts and progress. Ask the backend to add `done_count` and `total_count` to `ListResponse`.
3. **Session expiry is not shown while the app is open.** When the cookie expires, the next request returns 401 and the page shows "Your session has ended". The app does not yet redirect automatically.
4. **Production needs HTTPS and cross-site cookie rules.** Browsers only send `Secure` cookies over HTTPS. Cross-site requests need `SameSite=None; Secure` cookies and matching CORS settings. The Vite proxy avoids this in development only.
5. **Plain HTTP exposes passwords.** The backend address is `http://`. Use it only for testing. Ask for an HTTPS address before deployment.
6. **Email verification and password reset** exist on the server but have no screens yet.
7. **Account settings** at `/settings` display the signed-in name, email and session details, allow password changes, and allow signing out.

## 6. Questions for the backend developer

1. Confirm the status codes for wrong credentials, unverified accounts and suspended accounts, and the exact message text.
2. Should `ListResponse` include `done_count` and `total_count`?
3. Where should the account type be stored, and should it be sent at registration?
4. Will production use HTTPS on a separate domain? If so, confirm the cookie settings (`SameSite=None; Secure`) and the allowed frontend origin for CORS.
5. Does `DELETE` return 204 (no body) or 200 with a body?
6. Is the name "IBList" in the plan intentional? The product is IBTask.

## 7. Checking the server yourself

```powershell
curl.exe -i http://41.78.80.126:8001/api/auth/me
```

A `401` response means the endpoint exists and nobody is signed in. That is the expected result before login.
