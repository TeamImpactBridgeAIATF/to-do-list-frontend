import { summariseItems } from '../../lib/listStats.js'

// PRODUCTION connection to the backend.
//
// The endpoints below come from the backend team's PLAN. They are not confirmed yet.
// Confirm each one, and each response shape, with the backend developer before release.
// Field names are converted once, here: the backend uses snake_case (created_at, is_done, list_id).
//
// Known gap: the plan has no counts on the list response, so each list's counts are calculated by
// fetching its items. This is slow with many lists. Ask the backend to add counts to GET /api/lists.

const enc = encodeURIComponent

const toList = (raw) => ({
  id: String(raw.id),
  name: raw.name,
  createdAt: raw.created_at,
  updatedAt: raw.updated_at,
})

const toItem = (raw) => ({
  id: String(raw.id),
  listId: String(raw.list_id),
  text: raw.text,
  isDone: Boolean(raw.is_done),
  position: Number(raw.position ?? 0),
  createdAt: raw.created_at,
  updatedAt: raw.updated_at,
})

// Accepts either a bare array or an object wrapping it, such as { items: [...] }.
const rowsOf = (body, key) => (Array.isArray(body) ? body : body?.[key] ?? [])

// The "userKey" argument exists so both adapters share one signature. The server knows the user from the cookie.
export function createApiDataAdapter(client) {
  async function fetchItems(listId) {
    const body = await client.get(`/api/lists/${enc(listId)}/items`)
    return rowsOf(body, 'items').map(toItem)
  }

  async function withCounts(list) {
    const items = await fetchItems(list.id)
    return { ...list, counts: summariseItems(items) }
  }

  return {
    async listLists() {
      const body = await client.get('/api/lists')
      const lists = rowsOf(body, 'lists').map(toList)
      return Promise.all(lists.map((list) => withCounts(list)))
    },

    async getList(_userKey, listId) {
      return withCounts(toList(await client.get(`/api/lists/${enc(listId)}`)))
    },

    async createList(_userKey, name) {
      const list = toList(await client.post('/api/lists', { name }))
      return { ...list, counts: { total: 0, done: 0, open: 0, progress: 0 } }
    },

    async renameList(_userKey, listId, name) {
      return toList(await client.put(`/api/lists/${enc(listId)}`, { name }))
    },

    async deleteList(_userKey, listId) {
      await client.delete(`/api/lists/${enc(listId)}`)
      return null
    },

    async listItems(_userKey, listId) {
      return fetchItems(listId)
    },

    async createItem(_userKey, listId, text) {
      return toItem(await client.post(`/api/lists/${enc(listId)}/items`, { text }))
    },

    async updateItem(_userKey, itemId, changes) {
      const body = {}
      if (changes.text !== undefined) body.text = changes.text
      if (changes.isDone !== undefined) body.is_done = changes.isDone
      return toItem(await client.put(`/api/items/${enc(itemId)}`, body))
    },

    async deleteItem(_userKey, itemId) {
      await client.delete(`/api/items/${enc(itemId)}`)
      return null
    },
  }
}
