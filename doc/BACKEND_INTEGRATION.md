# Backend integration guide

This document is for the frontend developer and the backend developer. It explains what the frontend expects from the backend, what is still unconfirmed, and how to switch from development data to the real API.

## 1. What the backend plan means for the frontend

The backend team's plan describes the database tables and the endpoints they intend to build. It is a **proposal**, not a finished API. For the frontend that means:

- You do **not** build the backend, the database, or a second login system.
- The frontend already works end to end with **development data** stored in the browser. You can build and test every screen without the backend.
- When the backend is ready, you connect the frontend by changing one file and two settings (section 5).
- Until the backend developer confirms each endpoint and response shape, treat them as drafts.

## 2. Endpoints the frontend uses

These come from the backend plan. Confirm each one.

| Purpose | Method and path | Request body | Expected response |
|---|---|---|---|
| All lists | `GET /api/lists` | none | array of lists |
| One list | `GET /api/lists/{id}` | none | a list |
| Create list | `POST /api/lists` | `{ "name": "..." }` | the new list |
| Rename list | `PUT /api/lists/{id}` | `{ "name": "..." }` | the updated list |
| Delete list | `DELETE /api/lists/{id}` | none | 204 or 200 |
| Items in a list | `GET /api/lists/{id}/items` | none | array of items |
| Create item | `POST /api/lists/{id}/items` | `{ "text": "..." }` | the new item |
| Update item | `PUT /api/items/{id}` | `{ "text": "...", "is_done": true }` (either field) | the updated item |
| Delete item | `DELETE /api/items/{id}` | none | 204 or 200 |

Notes:
- The frontend sends **either** `text` or `is_done` (or both) on update, never anything else.
- The plan also lists `PATCH /api/items/{id}/toggle`. The frontend does not use it, because `PUT` with an explicit `is_done` is safer: repeating the request gives the same result.

## 3. Response shapes the frontend expects

Field names are snake_case from the backend. The frontend converts them once, in `src/services/data/apiDataAdapter.js`.

**List**
```json
{ "id": 7, "name": "Groceries", "created_at": "2026-12-13T09:00:00Z", "updated_at": "2026-12-13T09:00:00Z" }
```

**Item**
```json
{ "id": 12, "list_id": 7, "text": "Buy milk", "is_done": false, "position": 0,
  "created_at": "2026-12-13T09:01:00Z", "updated_at": "2026-12-13T09:01:00Z" }
```

`id` may be a number or a string. The frontend converts it to a string.

## 4. Errors

The frontend reads error responses as:
```json
{ "error": { "code": "VALIDATION", "message": "Items must be 500 characters or fewer" } }
```

If the backend returns a different shape, change only `readErrorDetails()` in `src/services/api/apiClient.js`. If an error has no body, the frontend uses its own message for the status code:

| Status | Frontend meaning |
|---|---|
| 401 | Session ended. The user must log in again. |
| 403 | Not allowed. |
| 404 | Not found. The list page shows "could not be found". |
| 400 or 422 | Validation failed. |
| 429 | Too many requests. |
| 5xx | Server error. |
| network failure | Offline. |

## 5. How to switch to the real backend

1. Set `VITE_DATA_MODE=api` and `VITE_API_BASE_URL=https://your-backend-address` in `.env.local` (or in your hosting settings for production).
2. Restart `npm run dev`. The notice "Development data" disappears from the pages.
3. Sign in. The real sign-in is still separate work (section 6): until it exists, the app cannot log in against the real backend.

Production builds always use the backend. Development data cannot reach a live site.

## 6. Authentication: what must be decided

The backend plan says users, password hashes and password reset tokens exist, but it does **not** list sign-in endpoints. Before the frontend can sign users in against the backend, the backend developer must confirm:

1. **Session method.** Recommended: an HTTP-only, Secure cookie set by the server. The frontend then sends `credentials: "include"` (already done in `apiClient.js`) and never handles the token. Alternative: a JWT returned in the body. If so, the frontend must store it in memory and send it as `Authorization: Bearer ...`. Do **not** store it in localStorage.
2. **Endpoints:** register, login, logout, and "who am I" (used to restore a session after a refresh).
3. **Response shapes** for those four, and the error codes.
4. **Session lifetime** and whether it renews automatically.
5. **CORS:** which frontend origins are allowed, and whether credentials are allowed.

The frontend authentication layer is in `src/services/authService.js`. A backend adapter follows the same contract as `mockAuthAdapter.js`.

## 7. Questions for the backend developer

Please answer these in writing before integration:

1. Confirm each endpoint in section 2, or send the real ones.
2. Confirm the response shapes in section 3.
3. Can `GET /api/lists` include `item_count` and `open_count` for each list? Without them, the frontend fetches every list's items, which is slow.
4. Confirm the error body shape in section 4.
5. Is `DELETE` answered with 204 (no body) or 200 (with a body)?
6. Should item positions be changed by the frontend? Reordering is not built yet.
7. Which sign-in method (section 6) will you use, and what are the sign-in, registration and "who am I" endpoints?
8. Is the project name "IBList" in the plan intentional? The product is IBTask.

## 8. Testing against the backend

1. Start the backend. Note its address.
2. In `.env.local`, set `VITE_DATA_MODE=api` and `VITE_API_BASE_URL`.
3. Run `npm run dev`.
4. Create a list, rename it, add items, tick them off, filter, and delete. Check each change in the backend's database.
5. Log in as a second user and confirm that you cannot see the first user's lists.

## 9. Known gaps

- Counts per list are calculated from items (see question 3).
- Development data is not shared between browsers or devices. The real backend is the only place for shared data.
- No automatic retry for failed requests.
- No optimistic updates: each change waits for the server, then reloads the list.
