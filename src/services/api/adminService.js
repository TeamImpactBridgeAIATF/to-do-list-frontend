import { API_BASE_URL } from '../../config/apiConfig.js'
import { createApiClient } from './apiClient.js'

// Admin endpoints documented in Backend_IBL/API_DOCUMENTATION.md.
// Every path and field here exists on the server; nothing is invented.
// Like the data adapter, snake_case fields are converted once, in this file.

const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''))

const toUser = (raw) => ({
  id: String(raw.id),
  name: raw.name,
  email: raw.email,
  role: raw.role,
  status: raw.status,
  emailVerified: Boolean(raw.email_verified),
  createdAt: raw.created_at,
  updatedAt: raw.updated_at,
  deletedAt: raw.deleted_at ?? null,
})

const toDeletedList = (raw) => ({
  id: String(raw.id),
  name: raw.name,
  userId: String(raw.user_id ?? ''),
  deletedAt: raw.deleted_at,
})

const toDeletedItem = (raw) => ({
  id: String(raw.id),
  text: raw.text,
  listId: String(raw.list_id ?? ''),
  deletedAt: raw.deleted_at,
})

const paginated = (body, key, convert) => ({
  items: (body[key] ?? []).map(convert),
  total: body.total ?? 0,
  skip: body.skip ?? 0,
  limit: body.limit ?? 0,
})

export function createAdminService(client) {
  return {
    // Current user with the fields /api/auth/me actually returns.
    getCurrentUser: () => client.get('/api/auth/me'),

    getSystemStats: () => client.get('/api/admin/stats/system'),
    getRoleStats: () => client.get('/api/admin/stats/users'),

    listUsers: (filters = {}) =>
      client
        .get('/api/admin/users', {
          params: clean({
            skip: filters.skip ?? 0,
            limit: filters.limit ?? 100,
            search: filters.search,
            role: filters.role,
            include_deleted: filters.includeDeleted ?? false,
          }),
        })
        .then((body) => paginated(body, 'users', toUser)),

    getUser: (userId) => client.get(`/api/admin/users/${encodeURIComponent(userId)}`).then(toUser),

    updateRole: (userId, role) =>
      client.put(`/api/admin/users/${encodeURIComponent(userId)}/role`, { role }).then(toUser),

    banUser: (userId, reason) =>
      client.post(`/api/admin/users/${encodeURIComponent(userId)}/ban`, clean({ reason })),

    unbanUser: (userId) => client.post(`/api/admin/users/${encodeURIComponent(userId)}/unban`),

    deleteUser: (userId) => client.delete(`/api/admin/users/${encodeURIComponent(userId)}`),

    listDeletedUsers: (filters = {}) =>
      client
        .get('/api/admin/recovery/users', { params: { skip: filters.skip ?? 0, limit: filters.limit ?? 100 } })
        .then((body) => paginated(body, 'users', toUser)),

    listDeletedLists: (filters = {}) =>
      client
        .get('/api/admin/recovery/lists', { params: { skip: filters.skip ?? 0, limit: filters.limit ?? 100 } })
        .then((body) => paginated(body, 'lists', toDeletedList)),

    listDeletedItems: (filters = {}) =>
      client
        .get('/api/admin/recovery/items', { params: { skip: filters.skip ?? 0, limit: filters.limit ?? 100 } })
        .then((body) => paginated(body, 'items', toDeletedItem)),

    restore: (kind, id) =>
      client.post(`/api/admin/recovery/${kind}/${encodeURIComponent(id)}/restore`),

    purge: (kind, id) =>
      client.delete(`/api/admin/recovery/${kind}/${encodeURIComponent(id)}/permanent`),

    // GET returns live defaults. PUT is documented to answer 501 until the
    // backend persists configuration; the page shows that response as a notice.
    getConfig: () => client.get('/api/admin/config'),
    updateConfig: (config) => client.put('/api/admin/config', config),
  }
}

export const adminService = createAdminService(createApiClient({ baseUrl: API_BASE_URL }))
